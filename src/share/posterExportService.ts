export async function posterBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  await document.fonts.ready
  return new Promise((resolve, reject) => canvas.toBlob(blob =>
    blob ? resolve(blob) : reject(new Error('Image export failed. Please try again.')), 'image/png'))
}

export function savePoster(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href=url; link.download=filename; link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

// Return false when native file sharing is unavailable so the caller can offer saving.
export async function sharePoster(blob: Blob, filename: string): Promise<boolean> {
  const file = new File([blob], filename, { type:'image/png' })
  if (!navigator.canShare?.({ files:[file] }) || !navigator.share) return false
  await navigator.share({ files:[file], title:'UNRACK Progress' })
  return true
}
