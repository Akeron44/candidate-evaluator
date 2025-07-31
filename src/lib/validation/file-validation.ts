import path from "path"

export interface FileProcessingError extends Error {
    code: 'UNSUPPORTED_FILE_TYPE' | 'CONVERSION_FAILED' | 'DOWNLOAD_FAILED' | 'FILE_TOO_LARGE' | 'INVALID_FILE'
 }

export const SUPPORTED_FILE_TYPES = {
    '.pdf': 'pdf',
    '.doc': 'doc',
    '.docx': 'docx'
} as const;

export type FileExtension = keyof typeof SUPPORTED_FILE_TYPES;

export const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10MB

export function getFileExtension(filename: string): FileExtension {
    const ext = path.extname(filename).toLowerCase() as FileExtension
    return ext
  }
  
  export function createFileProcessingError(
    code: FileProcessingError['code'], 
    message: string
  ): FileProcessingError {
    const error = new Error(message) as FileProcessingError
    error.code = code
    error.name = 'FileProcessingError'
    return error
  }
  
  // Helper function to validate file type before processing
  export function validateFileType(filename: string): { isValid: boolean; error?: string } {
    const extension = getFileExtension(filename)
    
    if (!SUPPORTED_FILE_TYPES[extension]) {
      return {
        isValid: false,
        error: `File type ${extension} is not supported. Supported types: ${Object.keys(SUPPORTED_FILE_TYPES).join(', ')}`
      }
    }
    
    return { isValid: true }
  }
  
  // Helper function to get human-readable file size
  export function formatFileSize(bytes: number): string {
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    if (bytes === 0) return '0 Bytes'
    const i = Math.floor(Math.log(bytes) / Math.log(1024))
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i]
  }