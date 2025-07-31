import ConvertAPI from 'convertapi'
import fs from 'fs/promises'
import path from 'path'
import os from 'os'
import { createFileProcessingError, FileExtension, FileProcessingError, getFileExtension, SUPPORTED_FILE_TYPES } from '../validation/file-validation'

const convertApi = new ConvertAPI(process.env.CONVERT_API_TOKEN!)
const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10MB limit

export async function processFiles(
  file: { name: string; base64Data: string; extension: FileExtension }
): Promise<string> {
  let tempFilePath: string | null = null;
  
    try {
      console.log(`📄 Processing file: ${file.name}...`);
      const buffer = Buffer.from(file.base64Data, 'base64');

      if(buffer.length > MAX_FILE_SIZE) {
        throw createFileProcessingError('FILE_TOO_LARGE', `File ${file.name} is too large. Maximum size is ${MAX_FILE_SIZE / (1024 * 1024)}MB`)
      }

      if (buffer.length === 0) {
        throw createFileProcessingError(
          'INVALID_FILE',
          `File ${file.name} is empty or corrupted`
        )
      }

      const fileExtension = getFileExtension(file.name)
      const sourceFormat = SUPPORTED_FILE_TYPES[fileExtension]

      if (!sourceFormat) {
        throw createFileProcessingError(
          'UNSUPPORTED_FILE_TYPE',
          `File type ${fileExtension} is not supported. Supported types: ${Object.keys(SUPPORTED_FILE_TYPES).join(', ')}`
        )
      }
      
      const tempDir = os.tmpdir()
      tempFilePath = path.join(tempDir, file.name)
      await fs.writeFile(tempFilePath, buffer)
      
      const convertedResults = await convertApi.convert('txt', { File: tempFilePath }, sourceFormat);
      if (!convertedResults?.file?.url) {
        throw createFileProcessingError(
          'CONVERSION_FAILED',
          `ConvertAPI did not return a valid file URL for ${file.name}`
        )
      }
      const response = await fetch(convertedResults.file.url);

      if (!response.ok) {
        throw createFileProcessingError(
          'DOWNLOAD_FAILED',
          `Failed to download converted file: ${response.status} ${response.statusText}`
        )
      }

      const parsedText = await response.text();

      if (!parsedText || parsedText.trim().length === 0) {
        throw createFileProcessingError(
          'CONVERSION_FAILED',
          `Converted file ${file.name} appears to be empty. The file might be corrupted or contain only images.`
        )
      }

      console.log(`✅ Successfully processed ${file.name}`)
      return `\n--- Content of ${file.name} ---\n${parsedText.trim()}\n\n`
      
    } catch (error) {
      console.error(`❌ Error processing file ${file.name}:`, error)
    
    if (error instanceof Error && 'code' in error) {
      const fileError = error as FileProcessingError
      return `\n--- Error processing ${file.name} ---\n` +
             `Error Type: ${fileError.code}\n` +
             `Details: ${fileError.message}\n` +
             `Note: Please provide file content manually or use a different file format.\n\n`
    }
    
    return `\n--- Error processing ${file.name} ---\n` +
           `Unexpected error: ${error instanceof Error ? error.message : 'Unknown error'}\n` +
           `Note: Please try re-uploading the file or use a different format.\n\n`
    
    } finally {
      if (tempFilePath) {
        try {
          await fs.unlink(tempFilePath)
          console.log(`🧹 Cleaned up temporary file: ${tempFilePath}`)
        } catch (cleanupError) {
          console.warn(`⚠️ Failed to clean up temporary file ${tempFilePath}:`, cleanupError)
        }
      }
    }
}
