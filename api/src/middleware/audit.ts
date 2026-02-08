/**
 * HIPAA Audit Logging Middleware
 * Records all user actions to DynamoDB audit table
 * Retained for 6 years per HIPAA requirements
 */
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, PutCommand } from '@aws-sdk/lib-dynamodb';

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

const AUDIT_TABLE = process.env.AUDIT_TABLE || 'entarchbot-audit';

export interface AuditEntry {
  userId: string;
  action: string;
  resource: string;
  details?: Record<string, unknown>;
  ip?: string;
  userAgent?: string;
}

export async function logAudit(entry: AuditEntry): Promise<void> {
  const timestamp = new Date().toISOString();
  const ttl = Math.floor(Date.now() / 1000) + 6 * 365 * 24 * 60 * 60; // 6 years

  try {
    await docClient.send(
      new PutCommand({
        TableName: AUDIT_TABLE,
        Item: {
          PK: `USER#${entry.userId}`,
          SK: `AUDIT#${timestamp}`,
          GSI1PK: `ACTION#${entry.action}`,
          GSI1SK: timestamp,
          ...entry,
          timestamp,
          ttl,
        },
      }),
    );
  } catch (err) {
    // Never fail the request due to audit logging — log to CloudWatch instead
    console.error('Audit log write failed:', JSON.stringify(err));
    console.error('Audit entry:', JSON.stringify(entry));
  }
}
