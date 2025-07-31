import { AlertTriangle } from 'lucide-react'

interface CriticalQuestionsProps {
  questions: string[]
}

export function CriticalQuestions({ questions }: CriticalQuestionsProps) {
  return (
    <div className="bg-white/70 backdrop-blur-xl shadow-2xl border border-white/20 p-6 rounded-3xl">
      <div className="flex items-center space-x-3 mb-4">
        <div className="p-2 bg-gradient-to-r from-orange-500 to-red-600 rounded-lg">
          <AlertTriangle className="w-5 h-5 text-white" />
        </div>
        <h3 className="text-xl font-bold text-gray-800">Critical Questions for Interview</h3>
      </div>
      <ul className="space-y-2">
        {questions.map((question, index) => (
          <li key={index} className="flex items-start space-x-3">
            <span className="text-orange-500 font-bold text-sm mt-1">{index + 1}.</span>
            <span className="text-gray-700">{question}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}