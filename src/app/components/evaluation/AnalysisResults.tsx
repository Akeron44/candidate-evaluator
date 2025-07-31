import { AnalysisResult } from '@/lib/types/evaluation'
import { ExecutiveSummary } from './ExecutiveSummary'
import { CriticalQuestions } from './CriticalQuestions'
import { SkillsAnalysis } from './SkillsAnalysis'
import { CandidateStrengths } from './CandidateStrengths'

interface AnalysisResultsProps {
  analysisResult: AnalysisResult
  onReset: () => void
}

export function AnalysisResults({ analysisResult, onReset }: AnalysisResultsProps) {
  return (
    <div className="mt-8 space-y-6">
      <ExecutiveSummary analysisResult={analysisResult} />
      <CriticalQuestions questions={analysisResult.criticalQuestions} />
      <SkillsAnalysis skillGaps={analysisResult.skillGaps} />
      <CandidateStrengths strengths={analysisResult.candidateStrengths} />
      
      <div className="text-center">
        <button
          onClick={onReset}
          className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-semibold py-2 px-6 rounded-lg transition-all duration-300"
        >
          Evaluate Another Candidate
        </button>
      </div>
    </div>
  )
}