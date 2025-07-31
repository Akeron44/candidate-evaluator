import { Upload, Users, CheckCircle, AlertTriangle, X } from 'lucide-react'
import { ACCEPTED_FILE_TYPES, SUPPORTED_FILE_DESCRIPTION } from '@/lib/constants/evaluation'
import { validateFileType, formatFileSize, MAX_FILE_SIZE } from '@/lib/validation/file-validation'
import { useState } from 'react'

interface FileUploadProps {
  cvFile: File | null
  setCvFile: (file: File | null) => void
  isDragOver: boolean
  onDragOver: (e: React.DragEvent) => void
  onDragLeave: (e: React.DragEvent) => void
  onDrop: (e: React.DragEvent) => void
  isSubmitting?: boolean
}

interface FileError {
  message: string
  type: 'size' | 'type' | 'general'
}

export function FileUpload({
  cvFile,
  setCvFile,
  isDragOver,
  onDragOver,
  onDragLeave,
  onDrop,
  isSubmitting = false
}: FileUploadProps) {
  const [fileError, setFileError] = useState<FileError | null>(null)

  const validateFile = (file: File): FileError | null => {
    // Check file size
    if (file.size > MAX_FILE_SIZE) {
      return {
        message: `File is too large. Maximum size is ${formatFileSize(MAX_FILE_SIZE)}.`,
        type: 'size'
      }
    }

    if (file.size === 0) {
      return {
        message: 'File appears to be empty.',
        type: 'general'
      }
    }

    // Check file type
    const validation = validateFileType(file.name)
    if (!validation.isValid) {
      return {
        message: validation.error || 'Invalid file type.',
        type: 'type'
      }
    }

    return null
  }

  const handleFileSelection = (file: File | null) => {
    if (!file) {
      setCvFile(null)
      setFileError(null)
      return
    }

    const error = validateFile(file)
    if (error) {
      setFileError(error)
      setCvFile(null)
      return
    }

    setFileError(null)
    setCvFile(file)
  }

  const clearFile = () => {
    setCvFile(null)
    setFileError(null)
  }

  const getFileDisplayInfo = () => {
    if (cvFile) {
      return {
        name: cvFile.name,
        size: formatFileSize(cvFile.size),
        type: cvFile.type || 'Unknown'
      }
    }
    return null
  }

  const fileInfo = getFileDisplayInfo()

  return (
    <div>
      <label className="block text-sm font-semibold text-gray-700 mb-3">
        <div className="flex items-center space-x-2">
          <Users className="w-4 h-4" />
          <span>Candidate CV</span>
          <span className="text-xs text-gray-500 font-normal">(Max {formatFileSize(MAX_FILE_SIZE)})</span>
        </div>
      </label>
      
      <div
        className={`relative border-2 border-dashed rounded-2xl p-8 text-center transition-all duration-300 ${
          isSubmitting
            ? 'border-gray-300 bg-gray-100 cursor-not-allowed'
            : fileError
            ? 'border-red-400 bg-red-50/50'
            : isDragOver
            ? 'border-indigo-400 bg-indigo-50/50'
            : cvFile
            ? 'border-green-400 bg-green-50/50'
            : 'border-gray-300 bg-gray-50/30 hover:border-indigo-400 hover:bg-indigo-50/30'
        }`}
        onDragOver={!isSubmitting ? onDragOver : undefined}
        onDragLeave={!isSubmitting ? onDragLeave : undefined}
        onDrop={!isSubmitting ? onDrop : undefined}
      >
        <input
          type="file"
          accept={ACCEPTED_FILE_TYPES}
          onChange={e => !isSubmitting && handleFileSelection(e.target.files?.[0] || null)}
          className={`absolute inset-0 w-full h-full opacity-0 z-0 ${isSubmitting ? 'cursor-not-allowed' : 'cursor-pointer'}`}
          disabled={isSubmitting}
        />
        
        <div className="space-y-4 relative z-10 pointer-events-none">
          {fileError ? (
            <AlertTriangle className="w-12 h-12 text-red-500 mx-auto" />
          ) : cvFile ? (
            <CheckCircle className="w-12 h-12 text-green-500 mx-auto" />
          ) : (
            <Upload className={`w-12 h-12 mx-auto transition-colors ${
              isDragOver ? 'text-indigo-500' : 'text-gray-400'
            }`} />
          )}
          
          <div>
            {fileError ? (
              <div className="space-y-2">
                <p className="text-red-600 font-semibold">Upload Error</p>
                <p className="text-sm text-red-600">{fileError.message}</p>
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    clearFile();
                  }}
                  className="inline-flex items-center space-x-1 text-sm font-medium text-white bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg transition-all duration-200 relative z-20 pointer-events-auto"
                  disabled={isSubmitting}
                >
                  <X className="w-3 h-3" />
                  <span>Clear and try again</span>
                </button>
              </div>
            ) : cvFile && fileInfo ? (
              <div className="space-y-2">
                <p className="text-green-600 font-semibold">CV file uploaded successfully</p>
                <div className="text-sm text-gray-600 space-y-1">
                  <p className="font-medium">{fileInfo.name}</p>
                  <p className="text-xs text-gray-500">{fileInfo.size}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-xs text-gray-500">
                    Click anywhere to select a different file, or remove current file:
                  </p>
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      clearFile();
                    }}
                    className="inline-flex items-center space-x-1 text-sm font-medium text-white bg-gray-600 hover:bg-gray-700 px-4 py-2 rounded-lg transition-all duration-200 relative z-20 pointer-events-auto"
                    disabled={isSubmitting}
                  >
                    <X className="w-3 h-3" />
                    <span>Remove file</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <p className="text-gray-600 font-medium">
                  {isSubmitting ? 'File upload disabled during analysis' : 'Drag & drop candidate CV here, or click to browse'}
                </p>
                <div className="text-sm text-gray-400 space-y-1">
                  <p>{SUPPORTED_FILE_DESCRIPTION}</p>
                  <p className="text-xs">Maximum file size: {formatFileSize(MAX_FILE_SIZE)}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
