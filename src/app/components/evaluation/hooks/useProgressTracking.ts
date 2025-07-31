import { INITIAL_PROGRESS_STEPS, STEP_ORDER } from "@/lib/constants/evaluation"
import { ProgressStep } from "@/lib/types/evaluation"
import { mapServerStepToFrontend } from "@/lib/utils/evaluation-helpers"
import { useState } from "react"

export function useProgressTracking() {
  const [progressSteps, setProgressSteps] = useState<ProgressStep[]>(INITIAL_PROGRESS_STEPS)
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null)

  const updateProgressStep = (stepId: string, status: 'active' | 'completed') => {
    console.log(`🔄 Frontend: Updating step ${stepId} to ${status}`)
    setProgressSteps(prev => prev.map(step => 
      step.id === stepId ? { ...step, status } : step
    ))
  }

  const pollProgress = async (sessionId: string) => {
    console.log(`📡 Polling progress for session: ${sessionId}`)
    
    try {
      const response = await fetch(`/api/upload?sessionId=${sessionId}`)
      console.log(`📡 Response status: ${response.status}`)
      
      if (response.ok) {
        const progress = await response.json()
        console.log(`📡 Progress received:`, progress)
        
        const frontendStepId = mapServerStepToFrontend(progress.step)
        console.log(`📡 Mapped step: ${progress.step} -> ${frontendStepId}`)
        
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
        
        console.log(`📡 Should continue polling: ${shouldContinue} (step: ${progress.step}, status: ${progress.status})`)
        
        if (shouldContinue) {
          setTimeout(() => pollProgress(sessionId), 1000)
        } else {
          console.log(`📡 Polling stopped`)
        }
      } else {
        console.error(`📡 Response not ok: ${response.status}`)
        const errorText = await response.text()
        console.error(`📡 Error response:`, errorText)
      }
    } catch (error) {
      console.error('📡 Error polling progress:', error)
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
