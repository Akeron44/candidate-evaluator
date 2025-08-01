// eslint-disable-next-line @typescript-eslint/no-require-imports
const { DynamoDBClient } = require('@aws-sdk/client-dynamodb')
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { DynamoDBDocumentClient, PutCommand, GetCommand } = require('@aws-sdk/lib-dynamodb')
// import { AnalysisResult, CandidateData } from '@/lib/validation/schema'
import type { AnalysisResult } from '@/lib/types/evaluation'
import type { CandidateData } from '@/lib/agents/extraction-agent'
// eslint-disable-next-line @typescript-eslint/no-require-imports
const dotenv = require('dotenv')

dotenv.config({ path: '.env.local' })

const client = new DynamoDBClient({
  region: process.env.AWS_REGION || 'eu-north-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  }
})

const docClient = DynamoDBDocumentClient.from(client)
const TABLE_NAME = process.env.DYNAMODB_TABLE_NAME || 'candidate-evaluator'

export class DynamoDBService {
  // Progress tracking methods
  async updateProgress(
    sessionId: string,
    step: string,
    status: 'active' | 'completed' | 'error',
    message: string
  ): Promise<void> {
    try {
      const now = new Date().toISOString()
      const ttl = Math.floor(Date.now() / 1000) + (24 * 60 * 60) // 24 hours

      await docClient.send(new PutCommand({
        TableName: TABLE_NAME,
        Item: {
          PK: `PROGRESS#${sessionId}`,
          SK: 'CURRENT',
          sessionId,
          step,
          status,
          message,
          createdAt: now,
          updatedAt: now,
          TTL: ttl
        }
      }))
    } catch {
      throw new Error('Failed to update progress in DynamoDB')
    }
  }

  async getProgress(sessionId: string) {
    try {
      const result = await docClient.send(new GetCommand({
        TableName: TABLE_NAME,
        Key: {
          PK: `PROGRESS#${sessionId}`,
          SK: 'CURRENT'
        }
      }))

      if (!result.Item) {
        return {
          step: 'pending',
          status: 'active',
          message: 'Waiting to start...'
        }
      }

      return {
        step: result.Item.step,
        status: result.Item.status,
        message: result.Item.message
      }
    } catch {
      return {
        step: 'pending',
        status: 'active',
        message: 'Status unavailable'
      }
    }
  }

  // Analysis results methods
  async storeAnalysisResult(
    sessionId: string,
    analysisData: AnalysisResult,
    requirements: string,
    candidateName?: string,
    fileName?: string
  ): Promise<string> {
    try {
      const resultId = `result_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      const now = new Date().toISOString()
      const ttl = Math.floor(Date.now() / 1000) + (30 * 24 * 60 * 60) // 30 days

      await docClient.send(new PutCommand({
        TableName: TABLE_NAME,
        Item: {
          PK: `ANALYSIS#${resultId}`,
          SK: 'RESULT',
          GSI1PK: `SESSION#${sessionId}`,
          GSI1SK: now,
          resultId,
          sessionId,
          candidateName,
          fileName,
          requirements: requirements.substring(0, 1000), // Truncate for DynamoDB limits
          analysisData,
          overallScore: analysisData.overallFit.score,
          recommendation: analysisData.overallFit.recommendation,
          isCompleted: true,
          createdAt: now,
          updatedAt: now,
          TTL: ttl
        }
      }))

      return resultId

    } catch {
      throw new Error('Failed to save analysis result')
    }
  }

  async getAnalysisResult(resultId: string): Promise<AnalysisResult | null> {
    try {
      const result = await docClient.send(new GetCommand({
        TableName: TABLE_NAME,
        Key: {
          PK: `ANALYSIS#${resultId}`,
          SK: 'RESULT'
        }
      }))

      if (!result.Item) return null

      return result.Item.analysisData as AnalysisResult
    } catch{
      throw new Error('Failed to get analysis result')
    }
  }

  // Store candidate data
  async storeCandidateData(
    sessionId: string,
    extractedData: CandidateData,
    fileName?: string
  ): Promise<void> {
    try {
      const now = new Date().toISOString()
      const ttl = Math.floor(Date.now() / 1000) + (7 * 24 * 60 * 60) // 7 days

      await docClient.send(new PutCommand({
        TableName: TABLE_NAME,
        Item: {
          PK: `CANDIDATE#${sessionId}`,
          SK: 'DATA',
          sessionId,
          extractedData,
          fileName,
          createdAt: now,
          TTL: ttl
        }
      }))
    } catch {
      throw new Error('Failed to save candidate data')
    }
  }
}

export const dynamodbService = new DynamoDBService()