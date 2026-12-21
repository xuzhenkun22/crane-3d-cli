import { Capacitor, registerPlugin } from '@capacitor/core'
import { saveAndroidExport } from './androidExport.js'

const CraneExport = registerPlugin('CraneExport')

export async function download(blob, filename) {
  if (Capacitor.getPlatform() === 'android') return saveAndroidExport(CraneExport, blob, filename)
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.click()
  setTimeout(() => URL.revokeObjectURL(url), 1500)
  return true
}
