import { useState } from "react"

export function useFileUpload() {
    const [isDragOverCV, setIsDragOverCV] = useState(false)
    
    const handleCVDragOver = (e: React.DragEvent) => {
      e.preventDefault()
      setIsDragOverCV(true)
    }
    
    const handleCVDragLeave = (e: React.DragEvent) => {
      e.preventDefault()
      setIsDragOverCV(false)
    }
    
    
    return { isDragOverCV, setIsDragOverCV, handleCVDragOver, handleCVDragLeave }
  }