const ALLOWED_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif']
const MAX_ORIGINAL_BYTES = 15 * 1024 * 1024 // 15MB upload ceiling before compression
const MAX_DIMENSION = 1280
const MAX_COMPRESSED_BYTES = 850 * 1024 // Keep individual cards comfortably under localStorage 5MB budget

export interface CompressedImageResult {
  dataUrl: string
  originalName: string
  approxBytes: number
  width: number
  height: number
}

function estimateDataUrlBytes(dataUrl: string): number {
  const base64 = dataUrl.split(',')[1] ?? ''
  return Math.floor((base64.length * 3) / 4)
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(objectUrl)
      resolve(img)
    }
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      reject(new Error('이미지를 불러오지 못했습니다. 다른 이미지 파일을 선택해 주세요.'))
    }
    img.src = objectUrl
  })
}

/**
 * Resizes and compresses an uploaded image so it fits safely inside browser localStorage.
 */
export async function compressImageFile(file: File): Promise<CompressedImageResult> {
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error('PNG, JPG, WebP, GIF 이미지 파일만 업로드할 수 있습니다.')
  }
  if (file.size > MAX_ORIGINAL_BYTES) {
    throw new Error('원본 파일이 너무 큽니다(최대 15MB). 크기를 줄여 다시 시도해 주세요.')
  }

  const img = await loadImage(file)
  let targetWidth = img.naturalWidth
  let targetHeight = img.naturalHeight

  if (Math.max(targetWidth, targetHeight) > MAX_DIMENSION) {
    const scale = MAX_DIMENSION / Math.max(targetWidth, targetHeight)
    targetWidth = Math.max(1, Math.round(targetWidth * scale))
    targetHeight = Math.max(1, Math.round(targetHeight * scale))
  }

  const canvas = document.createElement('canvas')
  canvas.width = targetWidth
  canvas.height = targetHeight
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    throw new Error('브라우저 캔버스 처리에 실패했습니다.')
  }

  // Fill white behind transparent images when converting to JPEG fallback
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, targetWidth, targetHeight)
  ctx.drawImage(img, 0, 0, targetWidth, targetHeight)

  const qualitySteps = [0.8, 0.68, 0.55]
  let dataUrl = ''
  let bytes = Infinity

  for (const quality of qualitySteps) {
    dataUrl = canvas.toDataURL('image/webp', quality)
    if (!dataUrl.startsWith('data:image/webp')) {
      dataUrl = canvas.toDataURL('image/jpeg', quality)
    }
    bytes = estimateDataUrlBytes(dataUrl)
    if (bytes <= MAX_COMPRESSED_BYTES) {
      break
    }
  }

  if (bytes > MAX_COMPRESSED_BYTES) {
    // One more downscale pass to protect localStorage capacity
    const retryCanvas = document.createElement('canvas')
    retryCanvas.width = Math.max(1, Math.round(targetWidth * 0.72))
    retryCanvas.height = Math.max(1, Math.round(targetHeight * 0.72))
    const retryCtx = retryCanvas.getContext('2d')
    if (retryCtx) {
      retryCtx.fillStyle = '#ffffff'
      retryCtx.fillRect(0, 0, retryCanvas.width, retryCanvas.height)
      retryCtx.drawImage(canvas, 0, 0, retryCanvas.width, retryCanvas.height)
      dataUrl = retryCanvas.toDataURL('image/jpeg', 0.65)
      bytes = estimateDataUrlBytes(dataUrl)
      targetWidth = retryCanvas.width
      targetHeight = retryCanvas.height
    }
  }

  return {
    dataUrl,
    originalName: file.name,
    approxBytes: bytes,
    width: targetWidth,
    height: targetHeight,
  }
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes}B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)}MB`
}
