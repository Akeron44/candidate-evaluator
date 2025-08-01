export class EvaluationAPI {
    static async submitEvaluation(data: FormData, sessionId: string) {
        const response = await fetch('/api/upload', {
          method: 'POST',
          headers: { 'x-session-id': sessionId },
          body: data,
        })
        
        if (!response.ok) {
          const errorData = await response.json()
          throw new Error(errorData.error || 'Failed to analyze candidate')
        }
        
        return response.json()
    
    }
  }