import { Brain } from 'lucide-react'
import { AnalysisResult } from '@/lib/types/evaluation'
import { getRecommendationColor, formatRecommendationText } from '@/lib/utils/evaluation-helpers'

interface ExecutiveSummaryProps {
  analysisResult: AnalysisResult
}

export function ExecutiveSummary({ analysisResult }: ExecutiveSummaryProps) {
  return (
    <div className="bg-white/70 backdrop-blur-xl shadow-2xl border border-white/20 p-6 rounded-3xl">
      <div className="flex items-center space-x-3 mb-4">
        <div className="p-2 bg-gradient-to-r from-green-500 to-blue-600 rounded-lg">
          <Brain className="w-5 h-5 text-white" />
        </div>
        <h3 className="text-xl font-bold text-gray-800">Executive Summary</h3>
        <div className={`px-3 py-1 rounded-full text-sm font-medium ${getRecommendationColor(analysisResult.overallFit.recommendation)}`}>
          {formatRecommendationText(analysisResult.overallFit.recommendation)}
        </div>
      </div>
      <p className="text-gray-700 mb-4">{analysisResult.executiveSummary}</p>
      <div className="flex items-center space-x-4">
        <div className="flex items-center space-x-2">
          <span className="text-sm font-medium text-gray-600">Overall Score:</span>
          <span className="text-lg font-bold text-indigo-600">{analysisResult.overallFit.score}/10</span>
        </div>
        <div className="flex-1 bg-gray-200 rounded-full h-2">
          <div 
            className="bg-gradient-to-r from-indigo-500 to-purple-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${analysisResult.overallFit.score * 10}%` }}
          ></div>
        </div>
      </div>
    </div>
  )
}