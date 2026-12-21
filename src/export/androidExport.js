const CHUNK_BYTES = 256 * 1024
const MAX_BYTES = 32 * 1024 * 1024
let saving = false

async function encodeChunk(blob) {
  const bytes = new Uint8Array(await blob.arrayBuffer())
  let text = ''
  for (let offset = 0; offset < bytes.length; offset += 8192) {
    text += String.fromCharCode(...bytes.subarray(offset, offset + 8192))
  }
  return btoa(text)
}

export async function saveAndroidExport(plugin, blob, filename) {
  if (saving) throw new Error('已有文件正在保存，请稍后重试')
  if (!blob.size || blob.size > MAX_BYTES) throw new Error('导出文件必须小于或等于 32 MiB，且不能为空')
  saving = true
  let staged = false
  try {
    await plugin.prepare({ filename, size: blob.size })
    staged = true
    for (let offset = 0; offset < blob.size; offset += CHUNK_BYTES) {
      const data = await encodeChunk(blob.slice(offset, offset + CHUNK_BYTES))
      await plugin.append({ data })
    }
    const result = await plugin.save()
    return result.saved
  } finally {
    try {
      if (staged) await plugin.discard()
    } catch {
      // Do not obscure the original result if temporary-file cleanup fails.
    } finally {
      saving = false
    }
  }
}
