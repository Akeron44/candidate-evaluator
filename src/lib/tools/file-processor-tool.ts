import { Tool } from "../agents/base-agent"
import { processFiles } from "../services/file-processing-service";
import path from 'path';

export class FileProcessorTool implements Tool {
  name = 'file_processor'

  async execute(file: { name: string; base64Data: string }): Promise<string> {
    const extension = path.extname(file.name).toLowerCase() as ".pdf" | ".doc" | ".docx";
    return await processFiles({ ...file, extension })
  }
}