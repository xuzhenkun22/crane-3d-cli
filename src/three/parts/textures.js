import * as T from 'three'

function textureFromCanvas(canvas) {
  const texture = new T.CanvasTexture(canvas)
  texture.colorSpace = T.SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

export function ratingTexture(config, lightPlate = false) {
  const c = document.createElement('canvas')
  c.width = 480
  c.height = 120
  const ctx = c.getContext('2d')
  ctx.font = 'bold 88px "Segoe UI", sans-serif'
  ctx.fillStyle = lightPlate ? '#202321' : '#f6efe3'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const rating = lightPlate && config.capacity < 1 ? `${Math.round(config.capacity * 1000)} kg` : `${config.capacity} t`
  ctx.fillText(rating, c.width / 2, c.height / 2 + 3, c.width - 16)
  return textureFromCanvas(c)
}

export function brandingTexture(text, image, aspect) {
  if (!text.trim() && !image) return null
  const c = document.createElement('canvas')
  c.width = Math.min(3072, Math.max(160, Math.round(154 * aspect)))
  c.height = 154
  const ctx = c.getContext('2d')
  const hasText = Boolean(text.trim())
  let imageW = 0, imageH = 0
  if (image) {
    const scale = Math.min(124 / image.naturalHeight, (hasText ? c.width * 0.24 : c.width * 0.92) / image.naturalWidth)
    imageW = image.naturalWidth * scale
    imageH = image.naturalHeight * scale
  }
  const gap = image && hasText ? 23 : 0
  let size = 130, textWidth = 0
  const font = () => { ctx.font = `800 ${size}px "Segoe UI", "Microsoft YaHei", sans-serif` }
  if (hasText) {
    font()
    const limit = c.width * 0.94 - imageW - gap
    if (ctx.measureText(text).width > limit) { size = Math.max(12, Math.floor(size * limit / ctx.measureText(text).width)); font() }
    textWidth = Math.min(limit, ctx.measureText(text).width)
  }
  const start = (c.width - imageW - gap - textWidth) / 2
  if (image) ctx.drawImage(image, start, (c.height - imageH) / 2, imageW, imageH)
  if (hasText) {
    ctx.textBaseline = 'middle'
    ctx.fillStyle = '#fff4de'
    ctx.fillText(text, start + imageW + gap, c.height / 2 + 4, textWidth)
  }
  return textureFromCanvas(c)
}
