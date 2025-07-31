
import { FileProcessorTool } from '../tools/file-processor-tool';
import { BaseAgent } from './base-agent'

export interface TechnicalSkill {
  name: string
  experienceYears?: number
  proficiencyLevel?: 'beginner' | 'intermediate' | 'advanced' | 'expert' | 'unspecified'
  lastUsed?: string
  context?: string 
}

export interface WorkExperience {
  jobTitle: string
  company: string
  duration: string
  startDate?: string
  endDate?: string
  responsibilities?: string[]
  technologies?: string[]
}

export interface CandidateData {
  // Experience
  totalExperience: {
    years: number
    isEstimated: boolean
    source: string // Where this info came from
  }
  
  // Technical Skills
  technicalSkills: TechnicalSkill[]
  
  // Work History
  workExperience: WorkExperience[]
  
  // Education
  education: {
    level: string
    field?: string
    institution?: string
    graduationYear?: number
  }
  
  // Gaps and Concerns
  potentialConcerns: string[]
  
  // Unclear/Missing Information
  ambiguousInformation: string[]
  
  // Other relevant info
  certifications?: string[]
  languages?: string[]
  availability?: string
}

export class ExtractionAgent extends BaseAgent {
  constructor() {
    super()
    this.addTool(new FileProcessorTool())
  }

  async execute(
    file: { name: string; base64Data: string }, 
    progressCallback?: (step: string, status: 'active' | 'completed', message: string) => void
  ): Promise<CandidateData> {
    console.log('🤖🦷 Extraction Agent: Processing candidate data...')

    if (progressCallback) {
      progressCallback('file-processing', 'active', `Converting ${file.name} to text...`)
    }

    const documentsText = await this.useTool('file_processor', file)
    
    if (progressCallback) {
      progressCallback('file-processing', 'completed', 'File conversion completed')
      progressCallback('extraction', 'active', 'Analyzing CV content with AI...')
    }
    
    const response = await this.openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [{
        role: 'system',
        content: `You are an HR data extraction specialist. Your job is to extract comprehensive candidate information from CVs to help HR make informed hiring decisions.

CRITICAL INSTRUCTIONS:
1. Extract ALL technical skills mentioned, even if experience level is unclear
2. For each skill, try to determine years of experience from context
3. If experience years are not explicitly stated, mark as "unspecified" - do NOT guess
4. Pay attention to job durations and try to map skills to specific roles
5. Flag any gaps in employment or unclear information
6. Be thorough - HR needs complete data to make decisions

RESPONSE FORMAT:
Return a valid JSON object with this exact structure:
{
  "totalExperience": {
    "years": number,
    "isEstimated": boolean,
    "source": "string explaining where this came from"
  },
  "technicalSkills": [
    {
      "name": "string",
      "experienceYears": number | null,
      "proficiencyLevel": "beginner|intermediate|advanced|expert|unspecified",
      "lastUsed": "string (when/where)",
      "context": "string (how they used it)"
    }
  ],
  "workExperience": [
    {
      "jobTitle": "string",
      "company": "string",
      "duration": "string",
      "startDate": "string",
      "endDate": "string",
      "responsibilities": ["string"],
      "technologies": ["string"]
    }
  ],
  "education": {
    "level": "string",
    "field": "string",
    "institution": "string",
    "graduationYear": number | null
  },
  "potentialConcerns": ["string"],
  "ambiguousInformation": ["string"],
  "certifications": ["string"],
  "languages": ["string"],
  "availability": "string"
}`
      }, {
        role: 'user',
        content: `Extract comprehensive information from this candidate's CV for HR evaluation:

CV CONTENT:
${documentsText}

FOCUS ON:
- Technical skills with specific experience years (if mentioned)
- Complete work history with dates and responsibilities
- Education details
- Any employment gaps or job hopping patterns
- Unclear or missing information that HR should clarify
- Certifications and additional qualifications
- Language skills and availability

BE PRECISE: If information is not explicitly stated, mark it as such rather than guessing.`
      }],
      temperature: 0.1, 
    })

    try {
      const content = response.choices[0]?.message?.content || '{}';
      const cleanedContent = content
        .replace(/^```json\s*/i, '')  
        .replace(/\s*```\s*$/i, '')   
        .trim()
      
      const parsed = JSON.parse(cleanedContent)
      console.log('✅ Extraction Agent: Successfully extracted data')
      return parsed
    } catch (error) {
      console.error('❌ Extraction agent JSON parse error:', error)
      return {
        totalExperience: {
          years: 0,
          isEstimated: true,
          source: 'Failed to parse CV'
        },
        technicalSkills: [],
        workExperience: [],
        education: {
          level: 'Unknown'
        },
        potentialConcerns: ['Failed to parse candidate data'],
        ambiguousInformation: ['CV processing error'],
        certifications: [],
        languages: [],
        availability: 'Unknown'
      }
    }
  }
}

