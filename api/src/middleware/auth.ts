/**
 * Auth0 JWT Authorizer for API Gateway Lambda
 * Validates tokens against Auth0 JWKS endpoint
 */
import type { APIGatewayTokenAuthorizerEvent, APIGatewayAuthorizerResult } from 'aws-lambda';
import jwt from 'jsonwebtoken';
import jwksClient from 'jwks-rsa';

const AUTH0_DOMAIN = process.env.AUTH0_DOMAIN!;
const AUTH0_AUDIENCE = process.env.AUTH0_AUDIENCE!;

const client = jwksClient({
  jwksUri: `https://${AUTH0_DOMAIN}/.well-known/jwks.json`,
  cache: true,
  rateLimit: true,
  jwksRequestsPerMinute: 10,
});

function getKey(header: jwt.JwtHeader, callback: jwt.SigningKeyCallback) {
  client.getSigningKey(header.kid, (err, key) => {
    if (err) return callback(err);
    const signingKey = key?.getPublicKey();
    callback(null, signingKey);
  });
}

function verifyToken(token: string): Promise<jwt.JwtPayload> {
  return new Promise((resolve, reject) => {
    jwt.verify(
      token,
      getKey,
      {
        audience: AUTH0_AUDIENCE,
        issuer: `https://${AUTH0_DOMAIN}/`,
        algorithms: ['RS256'],
      },
      (err, decoded) => {
        if (err) return reject(err);
        resolve(decoded as jwt.JwtPayload);
      },
    );
  });
}

function generatePolicy(
  principalId: string,
  effect: 'Allow' | 'Deny',
  resource: string,
  context?: Record<string, string>,
): APIGatewayAuthorizerResult {
  return {
    principalId,
    policyDocument: {
      Version: '2012-10-17',
      Statement: [
        {
          Action: 'execute-api:Invoke',
          Effect: effect,
          Resource: resource,
        },
      ],
    },
    context,
  };
}

/**
 * Convert a specific method ARN into a wildcard that covers all methods & resources.
 * Input:  arn:aws:execute-api:us-east-2:123456:abc123/dev/GET/integrations
 * Output: arn:aws:execute-api:us-east-2:123456:abc123/dev/*
 *
 * This is critical because API Gateway caches authorizer results by token.
 * Without wildcarding, a cached Allow for GET would Deny a subsequent POST.
 */
function wildcardArn(methodArn: string): string {
  const parts = methodArn.split(':');
  const apiGatewayArnParts = parts[5].split('/');
  // parts[5] = "{api-id}/{stage}/{method}/{resource...}"
  // Keep api-id and stage, replace everything else with *
  return parts.slice(0, 5).join(':') + ':' + apiGatewayArnParts[0] + '/' + apiGatewayArnParts[1] + '/*';
}

export async function handler(event: APIGatewayTokenAuthorizerEvent): Promise<APIGatewayAuthorizerResult> {
  const resource = wildcardArn(event.methodArn);

  try {
    const token = event.authorizationToken?.replace('Bearer ', '');
    if (!token) {
      return generatePolicy('anonymous', 'Deny', resource);
    }

    const decoded = await verifyToken(token);
    const userId = decoded.sub || 'unknown';

    return generatePolicy(userId, 'Allow', resource, {
      userId,
      email: (decoded as Record<string, string>).email || '',
    });
  } catch (err) {
    console.error('Auth error:', err);
    return generatePolicy('anonymous', 'Deny', resource);
  }
}
