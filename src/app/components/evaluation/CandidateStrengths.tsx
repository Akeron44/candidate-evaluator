import { Star } from 'lucide-react'
import { AnalysisResult } from '@/lib/types/evaluation'

interface CandidateStrengthsProps {
  strengths: AnalysisResult['candidateStrengths']
}

export function CandidateStrengths({ strengths }: CandidateStrengthsProps) {
  return (
    <div className="bg-white/70 backdrop-blur-xl shadow-2xl border border-white/20 p-6 rounded-3xl">
      <div className="flex items-center space-x-3 mb-4">
        <div className="p-2 bg-gradient-to-r from-green-500 to-emerald-600 rounded-lg">
          <Star className="w-5 h-5 text-white" />
        </div>
        <h3 className="text-xl font-bold text-gray-800">Candidate Strengths</h3>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {strengths.technicalSkills.length > 0 && (
          <div>
            <h4 className="font-semibold text-gray-700 mb-2">Technical Skills</h4>
            <ul className="space-y-1">
              {strengths.technicalSkills.map((skill, index) => (
                <li key={index} className="text-sm text-gray-600">• {skill}</li>
              ))}
            </ul>
          </div>
        )}
        
        {strengths.experience.length > 0 && (
          <div>
            <h4 className="font-semibold text-gray-700 mb-2">Experience</h4>
            <ul className="space-y-1">
              {strengths.experience.map((exp, index) => (
                <li key={index} className="text-sm text-gray-600">• {exp}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  )
}