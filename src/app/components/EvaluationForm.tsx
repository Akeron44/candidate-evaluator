'use client'

import { useState } from 'react'
import { FileText, Search } from 'lucide-react'
import { generateSessionId } from '@/lib/utils/evaluation-helpers'
import { ProgressIndicator } from './evaluation/ProgressIndicator'
import { FileUpload } from './evaluation/FileUpload'
import { AnalysisResults } from './evaluation/AnalysisResults'
import { useEvaluationForm } from './evaluation/hooks/useEvaluationForm'
import { useProgressTracking } from './evaluation/hooks/useProgressTracking'
import { useFileUpload } from './evaluation/hooks/useFileUpload'
import { EvaluationAPI } from './evaluation/services/evaluation-api'

export default function EvaluationForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { progressSteps, setCurrentSessionId, pollProgress, setProgressSteps } = useProgressTracking();
  const { isDragOverCV, setIsDragOverCV, handleCVDragOver, handleCVDragLeave } = useFileUpload();
  const { projectRequirements, setProjectRequirements, cvFile, setCvFile, analysisResult, setAnalysisResult, handleReset } = useEvaluationForm();


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setAnalysisResult(null)
    
    setProgressSteps(prev => prev.map(step => ({ ...step, status: 'pending' as const })))
    
    const sessionId = generateSessionId()
    setCurrentSessionId(sessionId)
    
    setTimeout(() => pollProgress(sessionId), 500)
    
    const data = new FormData()
    data.append('requirements', projectRequirements);
    if (cvFile) {
      data.append('cv', cvFile)
    }

    try {      
      const result = await EvaluationAPI.submitEvaluation(data, sessionId)
      
      setProgressSteps(prev => prev.map(step => ({ ...step, status: 'completed' as const })))
      setAnalysisResult(result)
    } catch (error) {
      setIsSubmitting(false)
      setError((error as Error).message)
      setProgressSteps(prev => prev.map(step => ({ ...step, status: 'pending' as const })))
    } finally {
      setIsSubmitting(false)
      setCurrentSessionId(null)
    }
  }

  const handleCVDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOverCV(false)
    const droppedFiles = e.dataTransfer.files
    if (droppedFiles.length > 0) {
      setCvFile(droppedFiles[0])
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center rounded-3xl">
      <div className="w-full max-w-4xl rounded-3xl">
        <div className="bg-white/70 backdrop-blur-xl shadow-2xl border border-white/20 p-8 md:p-12 rounded-3xl">
          <div className="text-center mb-10">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl mb-6">
              <Search className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-3">
              Candidate Evaluation
            </h1>
            <p className="text-gray-600 text-lg">
              Add project requirements and upload candidate CV for AI-powered skills analysis
            </p>
          </div>

          <div className="space-y-8">
            {/* Project Requirements */}
            <div className="group">
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                <div className="flex items-center space-x-2">
                  <FileText className="w-4 h-4" />
                  <span>Project Requirements</span>
                </div>
              </label>
              <div className="relative">
                <FileText className="absolute left-4 top-6 w-5 h-5 text-gray-400 group-focus-within:text-indigo-500 transition-colors" />
                <textarea
                  placeholder="Enter the project requirements, technologies needed, experience level, etc..."
                  required
                  rows={6}
                  value={projectRequirements}
                  onChange={e => setProjectRequirements(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 bg-gray-50/50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-300 text-gray-800 placeholder-gray-400 resize-none"
                />
              </div>
            </div>

            {/* File Upload */}
            <FileUpload
              cvFile={cvFile}
              setCvFile={setCvFile}
              isDragOver={isDragOverCV}
              onDragOver={handleCVDragOver}
              onDragLeave={handleCVDragLeave}
              onDrop={handleCVDrop}
              isSubmitting={isSubmitting}
            />
            {error && !error.includes('unsupported') && (
              <div className="text-red-500 text-sm mt-2">
                {error}
              </div>
            )}

            {cvFile?.name && cvFile?.name.split('.')[1] !== 'pdf' && cvFile?.name.split('.')[1] !== 'doc' && cvFile?.name.split('.')[1] !== 'docx' && (
              <div className="text-red-500 text-sm mt-2">
                Please upload a PDF, DOC, or DOCX file
              </div>
            )}

            {/* Progress Indicator */}
            {isSubmitting && (
              <ProgressIndicator progressSteps={progressSteps} />
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting || !projectRequirements.trim() || !cvFile}
              onClick={handleSubmit}
              className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-semibold py-4 px-8 rounded-2xl transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none shadow-lg hover:shadow-xl"
            >
              {isSubmitting ? (
                <div className="flex items-center justify-center space-x-2">
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  <span>Analyzing Candidate...</span>
                </div>
              ) : (
                <div className="flex items-center justify-center space-x-2">
                  <Search className="w-5 h-5" />
                  <span>Start Evaluation</span>
                </div>
              )}
            </button>
          </div>

          <div className="mt-8 text-center">
            <p className="text-sm text-gray-500">
              AI will analyze technologies, experience levels, and skill gaps automatically
            </p>
          </div>
        </div>

        {/* Analysis Results */}
        {analysisResult && (
          <AnalysisResults 
            analysisResult={analysisResult} 
            onReset={handleReset}
          />
        )}
      </div>
    </div>
  )
}
