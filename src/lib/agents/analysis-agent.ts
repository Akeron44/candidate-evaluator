import { BaseAgent } from './base-agent'
import { CandidateData } from './extraction-agent'

export interface SkillGap {
  skill: string
  required: boolean
  candidateLevel: 'not-mentioned' | 'insufficient' | 'unclear' | 'meets-requirement'
  requiredYears?: number
  candidateYears?: number
  reasoning: string
}

export interface ExperienceGap {
  area: string
  required: string
  candidateStatus: 'not-mentioned' | 'insufficient' | 'unclear' | 'meets-requirement'
  gap: string
  questionsToAsk: string[]
}

export interface AnalysisResult {
  // Core Analysis
  candidateStrengths: {
    technicalSkills: string[]
    experience: string[]
    education: string[]
    other: string[]
  }
  
  skillGaps: SkillGap[]
  experienceGaps: ExperienceGap[]
  
  // HR Action Items
  criticalQuestions: string[]
  skillVerifications: string[]
  clarificationsNeeded: string[]
  
  // Decision Support
  overallFit: {
    score: number // 1-10
    reasoning: string
    recommendation: 'strong-fit' | 'potential-fit' | 'weak-fit' | 'poor-fit'
  }
  
  // Interview Preparation
  interviewFocus: string[]
  technicalAssessmentNeeded: string[]
  
  // Summary
  executiveSummary: string
}

export class AnalysisAgent extends BaseAgent {
  async execute(candidateData: CandidateData, jobRequirements: string): Promise<AnalysisResult> {
    console.log('🤖🧠 Analysis Agent: Analyzing fit against requirements...')
    
    const response = await this.openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [{
        role: 'system',
        content: `You are an expert HR analyst specializing in technical hiring. Your role is to provide comprehensive, actionable analysis to help HR make informed decisions and conduct better interviews.

ANALYSIS APPROACH:
1. Compare candidate data against job requirements systematically
2. Clearly categorize what the candidate HAS vs LACKS vs needs CLARIFICATION
3. Pay special attention to experience gaps (years of experience)
4. Generate specific, actionable questions for HR to ask
5. Provide concrete recommendations for the hiring process

CRITICAL REQUIREMENTS:
- Be factual and specific - no assumptions
- Distinguish between "not mentioned" vs "insufficient detail" vs "unclear"
- For experience requirements, compare actual years vs required years
- Focus on gaps that are dealbreakers vs nice-to-haves
- Provide structured, scannable output for busy HR professionals

RESPONSE FORMAT:
Return valid JSON with this exact structure:
{
  "candidateStrengths": {
    "technicalSkills": ["skills they clearly possess"],
    "experience": ["relevant experience areas"],
    "education": ["education highlights"],
    "other": ["other strengths"]
  },
  "skillGaps": [
    {
      "skill": "string",
      "required": boolean,
      "candidateLevel": "not-mentioned|insufficient|unclear|meets-requirement",
      "requiredYears": number,
      "candidateYears": number,
      "reasoning": "specific explanation"
    }
  ],
  "experienceGaps": [
    {
      "area": "string",
      "required": "string",
      "candidateStatus": "not-mentioned|insufficient|unclear|meets-requirement",
      "gap": "string",
      "questionsToAsk": ["specific questions"]
    }
  ],
  "criticalQuestions": ["key questions HR must ask"],
  "skillVerifications": ["skills that need verification"],
  "clarificationsNeeded": ["unclear areas needing clarification"],
  "overallFit": {
    "score": number,
    "reasoning": "string",
    "recommendation": "strong-fit|potential-fit|weak-fit|poor-fit"
  },
  "interviewFocus": ["areas to focus on in interview"],
  "technicalAssessmentNeeded": ["skills requiring technical assessment"],
  "executiveSummary": "concise summary for decision makers"
}`
      }, {
        role: 'user',
        content: `Analyze this candidate against the job requirements and provide comprehensive HR insights:

CANDIDATE DATA:
${JSON.stringify(candidateData, null, 2)}

JOB REQUIREMENTS:
${jobRequirements}

ANALYSIS FOCUS:
1. Technical Skills Analysis:
   - Which required skills does the candidate clearly possess?
   - Which skills are missing or unclear?
   - Are experience years sufficient for each skill?

2. Experience Gaps:
   - Does overall experience meet minimum requirements?
   - Are there specific experience areas that need clarification?
   - What questions should HR ask about experience?

3. Red Flags & Concerns:
   - Employment gaps or job hopping patterns
   - Skills mentioned without sufficient detail
   - Mismatches between role level and experience

4. Interview Preparation:
   - What should HR focus on during the interview?
   - Which skills need technical verification?
   - What clarifications are most critical?

Provide specific, actionable insights that help HR make better hiring decisions.`
      }],
      temperature: 0.2,
    })

    try {
      const content = response.choices[0]?.message?.content || '{}'
      
      const cleanedContent = content
        .replace(/^```json\s*/i, '')  
        .replace(/\s*```\s*$/i, '')  
        .trim()
      
      const parsed = JSON.parse(cleanedContent)
      console.log('✅ Analysis Agent: Successfully analyzed candidate')
      return parsed
    } catch (error) {
      console.error('❌ Analysis agent JSON parse error:', error)
      return {
        candidateStrengths: {
          technicalSkills: [],
          experience: [],
          education: [],
          other: []
        },
        skillGaps: [],
        experienceGaps: [],
        criticalQuestions: ['Failed to analyze candidate - please review manually'],
        skillVerifications: [],
        clarificationsNeeded: ['Analysis system error'],
        overallFit: {
          score: 5,
          reasoning: 'Unable to complete analysis due to technical error',
          recommendation: 'weak-fit'
        },
        interviewFocus: [],
        technicalAssessmentNeeded: [],
        executiveSummary: 'Technical error prevented proper analysis. Please review candidate manually.'
      }
    }
  }
}
