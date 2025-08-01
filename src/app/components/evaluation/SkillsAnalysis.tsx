import { Target } from 'lucide-react'
import { AnalysisResult } from '@/lib/types/evaluation'
import { getSkillLevelColor, formatSkillLevel } from '@/lib/utils/evaluation-helpers'

interface SkillsAnalysisProps {
  skillGaps: AnalysisResult['skillGaps']
}

export function SkillsAnalysis({ skillGaps }: SkillsAnalysisProps) {
  const sortedSkillGaps = [...skillGaps].sort((a, b) => {
    const getPriority = (gap: typeof a) => {
      if (gap.required && gap.candidateLevel === 'meets-requirement') return 1
      if (gap.required) return 2
      return 3
    }
    
    return getPriority(a) - getPriority(b)
  })
  
  return (
    <div className="bg-white/70 backdrop-blur-xl shadow-2xl border border-white/20 p-6 rounded-3xl">
      <div className="flex items-center space-x-3 mb-4">
        <div className="p-2 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-lg">
          <Target className="w-5 h-5 text-white" />
        </div>
        <h3 className="text-xl font-bold text-gray-800">Skills Analysis</h3>
      </div>
      
      <div className="space-y-4">
        {sortedSkillGaps.map((gap, index) => (
          <div key={index} className="border border-gray-200 rounded-xl p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="font-semibold text-gray-800">{gap.skill}</span>
              <div className="flex items-center space-x-2">
                {gap.required && (
                  <span className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded">Required</span>
                )}
                <span className={`text-xs px-2 py-1 rounded ${getSkillLevelColor(gap.candidateLevel)}`}>
                  {formatSkillLevel(gap.candidateLevel)}
                </span>
              </div>
            </div>
            <p className="text-sm text-gray-600 mb-2">{gap.reasoning}</p>
            {gap.requiredYears && (
              <div className="text-xs text-gray-500">
                Required: {gap.requiredYears} years | Candidate: {gap.candidateYears || 'Not specified'} years
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}