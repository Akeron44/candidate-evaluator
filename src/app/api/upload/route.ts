import { AnalysisAgent } from '@/lib/agents/analysis-agent'
import { ExtractionAgent } from '@/lib/agents/extraction-agent'
import { validateFileType, MAX_FILE_SIZE } from '@/lib/validation/file-validation'
import { NextRequest, NextResponse } from 'next/server'

// In-memory progress store
interface ProgressState {
  step: string
  status: 'active' | 'completed' | 'error'
  message: string
  timestamp: number
}

const progressStore = new Map<string, ProgressState>()

// Clean up old sessions (older than 1 hour)
const CLEANUP_INTERVAL = 5 * 60 * 1000 // 5 minutes
const SESSION_TIMEOUT = 60 * 60 * 1000 // 1 hour

setInterval(() => {
  const cutoffTime = Date.now() - SESSION_TIMEOUT
  for (const [sessionId, progress] of progressStore.entries()) {
    if (progress.timestamp < cutoffTime) {
      progressStore.delete(sessionId)
    }
  }
}, CLEANUP_INTERVAL)

export async function POST(req: NextRequest) {
  const sessionId = req.headers.get('x-session-id') || Date.now().toString()
  
  const updateProgress = async (step: string, status: 'active' | 'completed' | 'error', message: string) => {
    progressStore.set(sessionId, {
      step,
      status,
      message,
      timestamp: Date.now()
    })
  }

  try {
    const formData = await req.formData()
    
    const requirements = formData.get('requirements') as string
    const cv = formData.get('cv') as File

    // Validate requirements
    if (!requirements?.trim()) {
      await updateProgress('validation', 'error', 'Project requirements are required')
      return NextResponse.json(
        { error: 'Project requirements are required' },
        { status: 400 }
      )
    }

    // Validate CV file presence
    if (!cv || cv.size === 0) {
      await updateProgress('validation', 'error', 'CV file is required')
      return NextResponse.json(
        { error: 'CV file is required. Please upload a valid PDF, DOC, or DOCX file.' },
        { status: 400 }
      )
    }

    // Validate file size
    if (cv.size > MAX_FILE_SIZE) {
      await updateProgress('validation', 'error', 'File too large')
      return NextResponse.json(
        { error: `File is too large. Maximum size is ${MAX_FILE_SIZE / (1024 * 1024)}MB.` },
        { status: 400 }
      )
    }

    // Validate file type
    const fileValidation = validateFileType(cv.name)
    if (!fileValidation.isValid) {
      await updateProgress('validation', 'error', 'Invalid file type')
      return NextResponse.json(
        { error: fileValidation.error || 'Unsupported file type. Please upload a PDF, DOC, or DOCX file.' },
        { status: 400 }
      )
    }


    // Extraction phase
    await updateProgress('file-processing', 'active', `Converting ${cv.name} to text...`)
    
    const extractionAgent = new ExtractionAgent()
    const candidateData = await extractionAgent.execute({
      name: cv.name,
      base64Data: Buffer.from(await cv.arrayBuffer()).toString('base64')
    }, updateProgress)
    
    await updateProgress('extraction', 'completed', 'Successfully extracted candidate data')

    // Analysis phase
    await updateProgress('analysis', 'active', 'Analyzing skills against requirements...')
    
    const analysisAgent = new AnalysisAgent()
    const analysisResult = await analysisAgent.execute(candidateData, requirements)

    await updateProgress('analysis', 'completed', 'Analysis completed')

    // Final report phase
    await updateProgress('report', 'active', 'Generating final report...')
    
    await updateProgress('report', 'completed', 'Report generated successfully')
    
    // Return result directly (no database storage)
    return NextResponse.json(analysisResult)
    
  } catch (error) {
    await updateProgress('error', 'error', 'Analysis failed. Please try again.')
    
    if (error instanceof Error) {
      if (error.message.includes('UNSUPPORTED_FILE_TYPE')) {
        return NextResponse.json(
          { error: 'Unsupported file type. Please upload a PDF, DOC, or DOCX file.' },
          { status: 400 }
        )
      }
      
      if (error.message.includes('FILE_TOO_LARGE')) {
        return NextResponse.json(
          { error: 'File is too large. Please upload a file smaller than 10MB.' },
          { status: 400 }
        )
      }
      
      if (error.message.includes('CONVERSION_FAILED')) {
        return NextResponse.json(
          { error: 'Failed to process the uploaded file. The file might be corrupted or contain only images. Please try a different file.' },
          { status: 400 }
        )
      }
    }
    
    return NextResponse.json(
      { error: 'Error analyzing candidate. Please try again.' },
      { status: 500 }
    )
  }
}

// GET endpoint for progress polling
export async function GET(req: NextRequest) {
  const url = new URL(req.url)
  const sessionId = url.searchParams.get('sessionId')
  
  if (!sessionId) {
    return NextResponse.json({ error: 'Session ID required' }, { status: 400 })
  }
  
  const progress = progressStore.get(sessionId)
  
  if (!progress) {
    return NextResponse.json({
      step: 'pending',
      status: 'active',
      message: 'Waiting to start...'
    })
  }
  
  return NextResponse.json({
    step: progress.step,
    status: progress.status,
    message: progress.message
  })
}

// import { AnalysisAgent } from '@/lib/agents/analysis-agent'
// import { ExtractionAgent } from '@/lib/agents/extraction-agent'
// import { validateFileType, MAX_FILE_SIZE } from '@/lib/validation/file-validation'
// import { dynamodbService } from '@/app/aws/dynamodb-service'
// import { NextRequest, NextResponse } from 'next/server'

// export async function POST(req: NextRequest) {
//   const sessionId = req.headers.get('x-session-id') || Date.now().toString()
  
//   const updateProgress = async (step: string, status: 'active' | 'completed' | 'error', message: string) => {
//     await dynamodbService.updateProgress(sessionId, step, status, message)
//   }

//   try {
//     const formData = await req.formData()
    
//     const requirements = formData.get('requirements') as string
//     const cv = formData.get('cv') as File

//     // Validate requirements
//     if (!requirements?.trim()) {
//       await updateProgress('validation', 'error', 'Project requirements are required')
//       return NextResponse.json(
//         { error: 'Project requirements are required' },
//         { status: 400 }
//       )
//     }

//     // Validate CV file presence
//     if (!cv || cv.size === 0) {
//       await updateProgress('validation', 'error', 'CV file is required')
//       return NextResponse.json(
//         { error: 'CV file is required. Please upload a valid PDF, DOC, or DOCX file.' },
//         { status: 400 }
//       )
//     }

//     // Validate file size
//     if (cv.size > MAX_FILE_SIZE) {
//       await updateProgress('validation', 'error', 'File too large')
//       return NextResponse.json(
//         { error: `File is too large. Maximum size is ${MAX_FILE_SIZE / (1024 * 1024)}MB.` },
//         { status: 400 }
//       )
//     }

//     // Validate file type
//     const fileValidation = validateFileType(cv.name)
//     if (!fileValidation.isValid) {
//       await updateProgress('validation', 'error', 'Invalid file type')
//       return NextResponse.json(
//         { error: fileValidation.error || 'Unsupported file type. Please upload a PDF, DOC, or DOCX file.' },
//         { status: 400 }
//       )
//     }

//     // Extraction phase
//     await updateProgress('file-processing', 'active', `Converting ${cv.name} to text...`)
    
//     const extractionAgent = new ExtractionAgent()
//     const candidateData = await extractionAgent.execute({
//       name: cv.name,
//       base64Data: Buffer.from(await cv.arrayBuffer()).toString('base64')
//     }, updateProgress)
    
//     await updateProgress('extraction', 'completed', 'Successfully extracted candidate data')
    
//     // Store candidate data for record keeping
//     await dynamodbService.storeCandidateData(sessionId, candidateData, cv.name)

//     // Analysis phase
//     await updateProgress('analysis', 'active', 'Analyzing skills against requirements...')
    
//     const analysisAgent = new AnalysisAgent()
//     const analysisResult = await analysisAgent.execute(candidateData, requirements)
    
//     await updateProgress('analysis', 'completed', 'Analysis completed')

//     // Final report phase
//     await updateProgress('report', 'active', 'Generating final report...')
    
//     // Store analysis result in database
//     const resultId = await dynamodbService.storeAnalysisResult(
//       sessionId,
//       analysisResult,
//       requirements,
//       undefined, // candidateName - could extract from CV
//       cv.name
//     )
    
//     await updateProgress('report', 'completed', 'Report generated successfully')
    
//     // Return result with database ID for future reference
//     return NextResponse.json({
//       ...analysisResult,
//       resultId // Include the database ID
//     })
    
//   } catch (error) {
//     await updateProgress('error', 'error', 'Analysis failed. Please try again.')
    
//     if (error instanceof Error) {
//       if (error.message.includes('UNSUPPORTED_FILE_TYPE')) {
//         return NextResponse.json(
//           { error: 'Unsupported file type. Please upload a PDF, DOC, or DOCX file.' },
//           { status: 400 }
//         )
//       }
      
//       if (error.message.includes('FILE_TOO_LARGE')) {
//         return NextResponse.json(
//           { error: 'File is too large. Please upload a file smaller than 10MB.' },
//           { status: 400 }
//         )
//       }
      
//       if (error.message.includes('CONVERSION_FAILED')) {
//         return NextResponse.json(
//           { error: 'Failed to process the uploaded file. The file might be corrupted or contain only images. Please try a different file.' },
//           { status: 400 }
//         )
//       }
//     }
    
//     return NextResponse.json(
//       { error: 'Error analyzing candidate. Please try again.' },
//       { status: 500 }
//     )
//   }
// }

// // Updated GET endpoint for progress polling
// export async function GET(req: NextRequest) {
//   const url = new URL(req.url)
//   const sessionId = url.searchParams.get('sessionId')
  
//   if (!sessionId) {
//     return NextResponse.json({ error: 'Session ID required' }, { status: 400 })
//   }
  
//   const progress = await dynamodbService.getProgress(sessionId)
//   return NextResponse.json(progress)
// }
