import { AnalysisResult } from "@/lib/types/evaluation"
import { useState } from "react"

export function useEvaluationForm() {
    const [projectRequirements, setProjectRequirements] = useState('')
    const [cvFile, setCvFile] = useState<File | null>(null)
    const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null)
    
    const handleReset = () => {
      setAnalysisResult(null)
      setProjectRequirements('')
      setCvFile(null)
    }
    
    
    return {
      projectRequirements,
      setProjectRequirements,
      cvFile,
      setCvFile,
      analysisResult,
      setAnalysisResult,
      handleReset
    }
  }