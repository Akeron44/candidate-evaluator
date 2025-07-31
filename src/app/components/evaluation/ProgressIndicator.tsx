import { ProgressStep } from '@/lib/types/evaluation'
import { getStepIcon } from '@/lib/utils/evaluation-helpers'

interface ProgressIndicatorProps {
  progressSteps: ProgressStep[]
}

export function ProgressIndicator({ progressSteps }: ProgressIndicatorProps) {
  return (
    <div className="bg-gray-50/50 border border-gray-200 rounded-2xl p-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">Analysis Progress</h3>
      <div className="space-y-4">
        {progressSteps.map((step) => (
          <div key={step.id} className="flex items-center space-x-4">
            <div className="flex-shrink-0">
              {getStepIcon(step.status)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <p className={`text-sm font-medium ${
                  step.status === 'completed' ? 'text-green-600' :
                  step.status === 'active' ? 'text-indigo-600' : 'text-gray-500'
                }`}>
                  {step.title}
                </p>
                <span className="text-xs text-gray-400">~{step.estimatedTime}</span>
              </div>
              <p className="text-xs text-gray-500 mt-1">{step.description}</p>
            </div>
            <div className={`w-2 h-2 rounded-full ${
              step.status === 'completed' ? 'bg-green-500' :
              step.status === 'active' ? 'bg-indigo-500' : 'bg-gray-300'
            }`} />
          </div>
        ))}
      </div>
      <div className="mt-4 text-center">
        <p className="text-sm text-gray-600">
          This process typically takes 60-90 seconds. Please don&apos;t close this tab.
        </p>
      </div>
    </div>
  )
}