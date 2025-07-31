import { ProgressStep } from '@/lib/types/evaluation'   

export const INITIAL_PROGRESS_STEPS: ProgressStep[] = [
  {
    id: 'file-processing',
    title: 'Processing CV File',
    description: 'Converting PDF/DOC to text for analysis',
    status: 'pending',
    estimatedTime: '10s'
  },
  {
    id: 'extraction',
    title: 'Extracting Candidate Data',
    description: 'AI analyzing skills, experience, and background',
    status: 'pending',
    estimatedTime: '30s'
  },
  {
    id: 'analysis',
    title: 'Comparing Against Requirements',
    description: 'Identifying gaps and generating insights',
    status: 'pending',
    estimatedTime: '40s'
  },
  {
    id: 'report',
    title: 'Generating Final Report',
    description: 'Creating actionable recommendations for HR',
    status: 'pending',
    estimatedTime: '10s'
  }
]

export const STEP_ORDER = ['file-processing', 'extraction', 'analysis', 'report']

export const ACCEPTED_FILE_TYPES = '.pdf,.doc,.docx'
export const SUPPORTED_FILE_DESCRIPTION = 'PDF, DOC, and DOCX files are supported' 