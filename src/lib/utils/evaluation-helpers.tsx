import { CheckCircle, Clock } from 'lucide-react'
import { RecommendationType, SkillLevel, ProgressStatus } from '../types/evaluation'

export const getRecommendationColor = (recommendation: RecommendationType): string => {
  switch (recommendation) {
    case 'strong-fit': return 'text-green-600 bg-green-50'
    case 'potential-fit': return 'text-yellow-600 bg-yellow-50'
    case 'weak-fit': return 'text-orange-600 bg-orange-50'
    case 'poor-fit': return 'text-red-600 bg-red-50'
    default: return 'text-gray-600 bg-gray-50'
  }
}

export const getSkillLevelColor = (level: SkillLevel): string => {
  switch (level) {
    case 'meets-requirement': return 'text-green-600 bg-green-50'
    case 'unclear': return 'text-yellow-600 bg-yellow-50'
    case 'insufficient': return 'text-orange-600 bg-orange-50'
    case 'not-mentioned': return 'text-red-600 bg-red-50'
    default: return 'text-gray-600 bg-gray-50'
  }
}

export const getStepIcon = (status: ProgressStatus) => {
  switch (status) {
    case 'completed': return <CheckCircle className="w-5 h-5 text-green-500" />
    case 'active': return <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
    default: return <Clock className="w-5 h-5 text-gray-400" />
  }
}

export const mapServerStepToFrontend = (serverStep: string): string => {
  switch (serverStep) {
    case 'file-processing': return 'file-processing'
    case 'extraction': return 'extraction'
    case 'analysis': return 'analysis'
    case 'report': return 'report'
    default: return 'file-processing'
  }
}

export const generateSessionId = (): string => {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9)
}

export const formatRecommendationText = (recommendation: RecommendationType): string => {
  return recommendation.replace('-', ' ').toUpperCase()
}

export const formatSkillLevel = (level: SkillLevel): string => {
  return level.replace('-', ' ')
}