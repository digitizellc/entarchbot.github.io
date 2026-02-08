/**
 * ECS Fargate Service
 * Launches OpenClaw bot containers on demand
 */
import { ECSClient, RunTaskCommand, DescribeTasksCommand } from '@aws-sdk/client-ecs';

const ecs = new ECSClient({});

const CLUSTER_ARN = process.env.ECS_CLUSTER_ARN!;
const TASK_DEFINITION = process.env.TASK_DEFINITION!;
const SUBNETS = (process.env.PRIVATE_SUBNETS || '').split(',');
const SECURITY_GROUP = process.env.SECURITY_GROUP!;

export interface LaunchConfig {
  userId: string;
  runId: string;
  outputRepo: string;
  outputBranch: string;
  tokenBudget: number;
  autoShutdown: boolean;
  secretRefs: string[]; // SSM Parameter Store paths for integration credentials
}

export async function launchBotContainer(config: LaunchConfig) {
  const result = await ecs.send(
    new RunTaskCommand({
      cluster: CLUSTER_ARN,
      taskDefinition: TASK_DEFINITION,
      launchType: 'FARGATE',
      count: 1,
      networkConfiguration: {
        awsvpcConfiguration: {
          subnets: SUBNETS,
          securityGroups: [SECURITY_GROUP],
          assignPublicIp: 'DISABLED', // Private subnets only (HIPAA)
        },
      },
      overrides: {
        containerOverrides: [
          {
            name: 'entarchbot-worker',
            environment: [
              { name: 'USER_ID', value: config.userId },
              { name: 'RUN_ID', value: config.runId },
              { name: 'OUTPUT_REPO', value: config.outputRepo },
              { name: 'OUTPUT_BRANCH', value: config.outputBranch },
              { name: 'TOKEN_BUDGET', value: String(config.tokenBudget) },
              { name: 'AUTO_SHUTDOWN', value: String(config.autoShutdown) },
              { name: 'SECRET_REFS', value: JSON.stringify(config.secretRefs) },
            ],
          },
        ],
      },
    }),
  );

  const taskArn = result.tasks?.[0]?.taskArn;
  return { taskArn, status: result.tasks?.[0]?.lastStatus };
}

export async function getTaskStatus(taskArn: string) {
  const result = await ecs.send(
    new DescribeTasksCommand({
      cluster: CLUSTER_ARN,
      tasks: [taskArn],
    }),
  );

  const task = result.tasks?.[0];
  return {
    status: task?.lastStatus,
    desiredStatus: task?.desiredStatus,
    stoppedReason: task?.stoppedReason,
    startedAt: task?.startedAt,
    stoppedAt: task?.stoppedAt,
  };
}
