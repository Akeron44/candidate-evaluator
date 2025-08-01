import { INITIAL_PROGRESS_STEPS, STEP_ORDER } from "@/lib/constants/evaluation"
import { ProgressStep } from "@/lib/types/evaluation"
import { mapServerStepToFrontend } from "@/lib/utils/evaluation-helpers"
import { useState } from "react"

export function useProgressTracking() {
  const [progressSteps, setProgressSteps] = useState<ProgressStep[]>(INITIAL_PROGRESS_STEPS)
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null)

  const updateProgressStep = (stepId: string, status: 'active' | 'completed') => {
    setProgressSteps(prev => prev.map(step => 
      step.id === stepId ? { ...step, status } : step
    ))
  }

  const pollProgress = async (sessionId: string) => {
    try {
      const response = await fetch(`/api/upload?sessionId=${sessionId}`)
      
      if (response.ok) {
        const progress = await response.json()
          
        const frontendStepId = mapServerStepToFrontend(progress.step)
        
        if (progress.status === 'completed') {
          updateProgressStep(frontendStepId, 'completed')
        } else if (progress.status === 'active') {
          setProgressSteps(prev => prev.map(step => {
            if (step.id === frontendStepId) {
              return { ...step, status: 'active' }
            } else {
              const currentIndex = STEP_ORDER.indexOf(frontendStepId)
              const stepIndex = STEP_ORDER.indexOf(step.id)
              
              if (stepIndex < currentIndex) {
                return { ...step, status: 'completed' }
              }
              return step
            }
          }))
        }
        
        // Continue polling if not finished
        const isFinished = progress.step === 'report' && progress.status === 'completed'
        const shouldContinue = progress.status !== 'error' && !isFinished
        
        if (shouldContinue) {
          setTimeout(() => pollProgress(sessionId), 1000)
        } else if (!isFinished) {
          // Only throw error if it's not finished AND not continuing (meaning it errored)
          throw new Error('Analysis failed. Please try again.')
        }
        // If isFinished is true, just stop polling - don't throw an error
      } else {
        const errorText = await response.text()
        throw new Error(errorText)
      }
    } catch {
      setTimeout(() => pollProgress(sessionId), 2000)
    }
  }
  
  return {
    progressSteps,
    currentSessionId,
    pollProgress,
    setCurrentSessionId,
    setProgressSteps
  }
}
