import { brandingTexture, ratingTexture } from '../three/parts/textures.js'

function setTexture(state, surfaces, next) {
  const previous = new Set(surfaces.map(surface => surface.material.map))
  for (const surface of surfaces) {
    surface.material.map = next
    surface.material.needsUpdate = true
    surface.visible = Boolean(next)
  }
  previous.forEach(texture => { if (texture && texture !== next) texture.dispose() })
  state.dirtyRender = true
}

export function createBranding(state, props) {
  let brandRevision = 0, loadedLogo = '', logoImage = null

  async function updateBranding() {
    const target = state.model
    if (!target) return
    const revision = ++brandRevision
    const { text, logo } = props.config
    // Logo 解码是异步的；旧型号或旧请求不能覆盖当前模型贴图。
    if (logo !== loadedLogo) {
      let image = null
      if (logo) {
        image = new Image()
        image.src = logo
        try { await image.decode() } catch { image = null }
      }
      if (revision !== brandRevision || target !== state.model) return
      loadedLogo = logo
      logoImage = image
    }
    const first = target.brands[0]
    if (first) setTexture(state, target.brands, brandingTexture(text, logoImage, first.scale.x / first.scale.y))
  }

  return {
    updateBranding,
    updateRating() {
      setTexture(state, state.model.rated, ratingTexture(props.config, props.product.model.kind === 'kbk'))
    },
    invalidate() { brandRevision++ },
  }
}
