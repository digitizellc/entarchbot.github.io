/**
 * Integration CRUD Handler
 * Manages user integrations (GitHub, GitLab, AWS, Azure, GCP, etc.)
 * Credentials stored in AWS Secrets Manager (never in DynamoDB)
 */
import type { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, PutCommand, QueryCommand, DeleteCommand } from '@aws-sdk/lib-dynamodb';
import { SecretsManagerClient, CreateSecretCommand, UpdateSecretCommand, DeleteSecretCommand } from '@aws-sdk/client-secrets-manager';
import { logAudit } from '../middleware/audit.js';

const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({}));
const sm = new SecretsManagerClient({});

const TABLE = process.env.TABLE_NAME || 'entarchbot-main';
const SECRET_PREFIX = process.env.SECRET_PREFIX || 'entarchbot/integrations';

function response(statusCode: number, body: unknown): APIGatewayProxyResult {
  return {
    statusCode,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Content-Type,Authorization',
      'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
    },
    body: JSON.stringify(body),
  };
}

export async function handler(event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> {
  const userId = event.requestContext.authorizer?.userId;
  if (!userId) return response(401, { error: 'Unauthorized' });

  const method = event.httpMethod;
  const integrationId = event.pathParameters?.id;

  try {
    switch (method) {
      // List all integrations for user
      case 'GET': {
        if (integrationId) {
          // Get single integration
          const result = await ddb.send(
            new QueryCommand({
              TableName: TABLE,
              KeyConditionExpression: 'PK = :pk AND SK = :sk',
              ExpressionAttributeValues: {
                ':pk': `USER#${userId}`,
                ':sk': `INTEGRATION#${integrationId}`,
              },
            }),
          );
          return response(200, { integration: result.Items?.[0] || null });
        }

        const result = await ddb.send(
          new QueryCommand({
            TableName: TABLE,
            KeyConditionExpression: 'PK = :pk AND begins_with(SK, :prefix)',
            ExpressionAttributeValues: {
              ':pk': `USER#${userId}`,
              ':prefix': 'INTEGRATION#',
            },
          }),
        );
        return response(200, { integrations: result.Items || [] });
      }

      // Create or update integration
      case 'POST':
      case 'PUT': {
        const body = JSON.parse(event.body || '{}');
        const { type, name, credentials, endpoint } = body;

        if (!type || !name) {
          return response(400, { error: 'type and name are required' });
        }

        const id = integrationId || `${type}-${Date.now()}`;
        const secretName = `${SECRET_PREFIX}/${userId}/${id}`;

        // Store credentials in Secrets Manager (encrypted with KMS CMK)
        if (credentials) {
          try {
            await sm.send(
              new CreateSecretCommand({
                Name: secretName,
                SecretString: JSON.stringify(credentials),
                Description: `EntArchBot integration credentials for ${name}`,
              }),
            );
          } catch (err: unknown) {
            if ((err as { name?: string }).name === 'ResourceExistsException') {
              await sm.send(
                new UpdateSecretCommand({
                  SecretId: secretName,
                  SecretString: JSON.stringify(credentials),
                }),
              );
            } else {
              throw err;
            }
          }
        }

        // Store metadata in DynamoDB (no credentials here)
        const now = new Date().toISOString();
        await ddb.send(
          new PutCommand({
            TableName: TABLE,
            Item: {
              PK: `USER#${userId}`,
              SK: `INTEGRATION#${id}`,
              type,
              name,
              endpoint: endpoint || null,
              secretRef: secretName,
              status: 'connected',
              createdAt: now,
              updatedAt: now,
            },
          }),
        );

        await logAudit({
          userId,
          action: method === 'POST' ? 'integration.create' : 'integration.update',
          resource: id,
          details: { type, name },
        });

        return response(method === 'POST' ? 201 : 200, { id, status: 'connected' });
      }

      // Delete integration
      case 'DELETE': {
        if (!integrationId) return response(400, { error: 'Integration ID required' });

        const secretName = `${SECRET_PREFIX}/${userId}/${integrationId}`;

        // Delete secret
        try {
          await sm.send(new DeleteSecretCommand({ SecretId: secretName, ForceDeleteWithoutRecovery: true }));
        } catch {
          // Ignore if secret doesn't exist
        }

        // Delete metadata
        await ddb.send(
          new DeleteCommand({
            TableName: TABLE,
            Key: { PK: `USER#${userId}`, SK: `INTEGRATION#${integrationId}` },
          }),
        );

        await logAudit({ userId, action: 'integration.delete', resource: integrationId });

        return response(200, { deleted: true });
      }

      default:
        return response(405, { error: 'Method not allowed' });
    }
  } catch (err) {
    console.error('Integration handler error:', err);
    return response(500, { error: 'Internal server error' });
  }
}
