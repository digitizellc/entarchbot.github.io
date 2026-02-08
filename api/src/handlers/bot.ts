/**
 * Bot Launch/Stop/Status Handler
 * Orchestrates OpenClaw bot via Step Functions → ECS Fargate
 */
import type { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { ECSClient, DescribeTasksCommand, StopTaskCommand } from '@aws-sdk/client-ecs';
import { SFNClient, StartExecutionCommand, DescribeExecutionCommand } from '@aws-sdk/client-sfn';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, PutCommand, QueryCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import { logAudit } from '../middleware/audit.js';

const ecs = new ECSClient({});
const sfn = new SFNClient({});
const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({}));

const TABLE = process.env.TABLE_NAME || 'entarchbot-main';
const STATE_MACHINE_ARN = process.env.STATE_MACHINE_ARN!;
const CLUSTER_ARN = process.env.ECS_CLUSTER_ARN!;
const ARTIFACTS_BUCKET = process.env.ARTIFACTS_BUCKET!;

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
  const action = event.pathParameters?.action; // launch | stop | status | history

  try {
    switch (action) {
      // Launch a new bot run
      case 'launch': {
        if (method !== 'POST') return response(405, { error: 'POST required' });

        const body = JSON.parse(event.body || '{}');
        const {
          orgUrl= "https://github.com/digitizellc",
          outputRepo,
          outputBranch = 'main',
          tokenBudget = 10000,
          autoShutdown = true,
        } = body;

        if (!orgUrl) return response(400, { error: 'orgUrl is required (GitHub org URL)' });
        if (!outputRepo) return response(400, { error: 'outputRepo is required' });

        const runId = `run-${Date.now()}`;
        const now = new Date().toISOString();

        // Start Step Functions execution
        const execution = await sfn.send(
          new StartExecutionCommand({
            stateMachineArn: STATE_MACHINE_ARN,
            name: runId,
            input: JSON.stringify({
              userId,
              runId,
              containerEnv: [
                { Name: 'USER_ID', Value: userId },
                { Name: 'RUN_ID', Value: runId },
                { Name: 'ORG_URL', Value: orgUrl },
                { Name: 'OUTPUT_REPO', Value: outputRepo },
                { Name: 'OUTPUT_BRANCH', Value: outputBranch },
                { Name: 'TOKEN_BUDGET', Value: String(tokenBudget) },
                { Name: 'AUTO_SHUTDOWN', Value: String(autoShutdown) },
                { Name: 'ARTIFACTS_BUCKET', Value: ARTIFACTS_BUCKET },
              ],
            }),
          }),
        );

        // Record run in DynamoDB
        await ddb.send(
          new PutCommand({
            TableName: TABLE,
            Item: {
              PK: `USER#${userId}`,
              SK: `RUN#${runId}`,
              status: 'queued',
              executionArn: execution.executionArn,
              orgUrl,
              outputRepo,
              outputBranch,
              tokenBudget,
              autoShutdown,
              tokensUsed: 0,
              docsGenerated: 0,
              createdAt: now,
              updatedAt: now,
            },
          }),
        );

        await logAudit({
          userId,
          action: 'bot.launch',
          resource: runId,
          details: { orgUrl, outputRepo, tokenBudget },
        });

        return response(200, { runId, status: 'queued', executionArn: execution.executionArn });
      }

      // Stop a running bot
      case 'stop': {
        if (method !== 'POST') return response(405, { error: 'POST required' });

        const body = JSON.parse(event.body || '{}');
        const { runId, taskArn } = body;

        if (taskArn) {
          await ecs.send(
            new StopTaskCommand({
              cluster: CLUSTER_ARN,
              task: taskArn,
              reason: `Stopped by user ${userId}`,
            }),
          );
        }

        if (runId) {
          await ddb.send(
            new UpdateCommand({
              TableName: TABLE,
              Key: { PK: `USER#${userId}`, SK: `RUN#${runId}` },
              UpdateExpression: 'SET #status = :status, updatedAt = :now',
              ExpressionAttributeNames: { '#status': 'status' },
              ExpressionAttributeValues: { ':status': 'stopped', ':now': new Date().toISOString() },
            }),
          );
        }

        await logAudit({ userId, action: 'bot.stop', resource: runId || 'unknown' });

        return response(200, { stopped: true });
      }

      // Get current bot status
      case 'status': {
        const result = await ddb.send(
          new QueryCommand({
            TableName: TABLE,
            KeyConditionExpression: 'PK = :pk AND begins_with(SK, :prefix)',
            ExpressionAttributeValues: {
              ':pk': `USER#${userId}`,
              ':prefix': 'RUN#',
            },
            ScanIndexForward: false,
            Limit: 1,
          }),
        );

        const latestRun = result.Items?.[0];
        if (!latestRun) return response(200, { status: 'idle', run: null });

        // If running, check Step Functions execution status
        if (latestRun.executionArn && ['queued', 'running'].includes(latestRun.status as string)) {
          const execution = await sfn.send(
            new DescribeExecutionCommand({ executionArn: latestRun.executionArn as string }),
          );
          latestRun.executionStatus = execution.status;
        }

        return response(200, { status: latestRun.status, run: latestRun });
      }

      // Get run history
      case 'history': {
        const result = await ddb.send(
          new QueryCommand({
            TableName: TABLE,
            KeyConditionExpression: 'PK = :pk AND begins_with(SK, :prefix)',
            ExpressionAttributeValues: {
              ':pk': `USER#${userId}`,
              ':prefix': 'RUN#',
            },
            ScanIndexForward: false,
            Limit: 20,
          }),
        );

        return response(200, { runs: result.Items || [] });
      }

      default:
        return response(400, { error: 'Invalid action. Use: launch, stop, status, history' });
    }
  } catch (err) {
    console.error('Bot handler error:', err);
    return response(500, { error: 'Internal server error' });
  }
}
