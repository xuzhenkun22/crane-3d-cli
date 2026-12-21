export async function download(blob, filename) {
  if (window.craneDesktop) return window.craneDesktop.saveExport(filename, await blob.arrayBuffer())

  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.click()
  setTimeout(() => URL.revokeObjectURL(url), 1500)
  return true
}
