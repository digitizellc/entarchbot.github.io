/**
 * Usage & Billing Handler
 * Token credit tracking, overage calculation, and billing history
 */
import type { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, QueryCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';

const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({}));
const TABLE = process.env.TABLE_NAME || 'entarchbot-main';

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

  const action = event.pathParameters?.action; // summary | daily | runs

  try {
    switch (action) {
      // Monthly summary
      case 'summary': {
        const currentMonth = new Date().toISOString().slice(0, 7); // YYYY-MM

        const result = await ddb.send(
          new QueryCommand({
            TableName: TABLE,
            KeyConditionExpression: 'PK = :pk AND SK = :sk',
            ExpressionAttributeValues: {
              ':pk': `USER#${userId}`,
              ':sk': `USAGE#${currentMonth}`,
            },
          }),
        );

        const usage = result.Items?.[0] || {
          tokensUsed: 0,
          tokensIncluded: 200000,
          overageTokens: 0,
          overageCost: 0,
          plan: 'scale',
          planCost: 1490,
          overageRate: 0.009,
        };

        return response(200, { usage });
      }

      // Daily breakdown
      case 'daily': {
        const currentMonth = new Date().toISOString().slice(0, 7);

        const result = await ddb.send(
          new QueryCommand({
            TableName: TABLE,
            KeyConditionExpression: 'PK = :pk AND begins_with(SK, :prefix)',
            ExpressionAttributeValues: {
              ':pk': `USER#${userId}`,
              ':prefix': `USAGE_DAILY#${currentMonth}`,
            },
          }),
        );

        return response(200, { daily: result.Items || [] });
      }

      // Per-run token breakdown
      case 'runs': {
        const result = await ddb.send(
          new QueryCommand({
            TableName: TABLE,
            KeyConditionExpression: 'PK = :pk AND begins_with(SK, :prefix)',
            ExpressionAttributeValues: {
              ':pk': `USER#${userId}`,
              ':prefix': 'RUN#',
            },
            ScanIndexForward: false,
            Limit: 50,
          }),
        );

        const runs = (result.Items || []).map((run) => ({
          runId: (run.SK as string).replace('RUN#', ''),
          status: run.status,
          tokensUsed: run.tokensUsed || 0,
          docsGenerated: run.docsGenerated || 0,
          createdAt: run.createdAt,
        }));

        return response(200, { runs });
      }

      default:
        return response(400, { error: 'Invalid action. Use: summary, daily, runs' });
    }
  } catch (err) {
    console.error('Usage handler error:', err);
    return response(500, { error: 'Internal server error' });
  }
}
