export interface AnalysisResult {
  candidateStrengths: {
    technicalSkills: string[]
    experience: string[]
    education: string[]
    other: string[]
  }
  skillGaps: Array<{
    skill: string
    required: boolean
    candidateLevel: 'not-mentioned' | 'insufficient' | 'unclear' | 'meets-requirement'
    requiredYears?: number
    candidateYears?: number
    reasoning: string
  }>
  experienceGaps: Array<{
    area: string
    required: string
    candidateStatus: 'not-mentioned' | 'insufficient' | 'unclear' | 'meets-requirement'
    gap: string
    questionsToAsk: string[]
  }>
  criticalQuestions: string[]
  skillVerifications: string[]
  clarificationsNeeded: string[]
  overallFit: {
    score: number
    reasoning: string
    recommendation: 'strong-fit' | 'potential-fit' | 'weak-fit' | 'poor-fit'
  }
  interviewFocus: string[]
  technicalAssessmentNeeded: string[]
  executiveSummary: string
  resultId?: string // Add this for the database ID
}

// Keep your existing ProgressStep interface
export interface ProgressStep {
  id: string
  title: string
  description: string
  status: 'pending' | 'active' | 'completed'
  estimatedTime: string
}

export type SkillLevel = 'not-mentioned' | 'insufficient' | 'unclear' | 'meets-requirement'
export type CandidateStatus = 'not-mentioned' | 'insufficient' | 'unclear' | 'meets-requirement'
export type RecommendationType = 'strong-fit' | 'potential-fit' | 'weak-fit' | 'poor-fit'
export type ProgressStatus = 'pending' | 'active' | 'completed'
