import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'

export function usePreviewLayout({ stage, notify, restoreFocus }) {
  const expanded = ref(false), fallbackExpanded = ref(false), widePreview = ref(false)
  const catalogOpen = ref(false), configOpen = ref(false)
  let fullscreenPending = false, wideMedia

  function syncPreviewLayout() {
    widePreview.value = wideMedia.matches
    catalogOpen.value = configOpen.value = widePreview.value
  }
  function setPanel(panel, open) {
    const target = panel === 'catalog' ? catalogOpen : configOpen
    const other = panel === 'catalog' ? configOpen : catalogOpen
    // 窄屏只允许一个抽屉覆盖画布，为模型保留取景区域。
    if (!widePreview.value && open) other.value = false
    target.value = open
  }
  function togglePanel(panel) {
    setPanel(panel, !(panel === 'catalog' ? catalogOpen.value : configOpen.value))
  }
  function onFullscreenChange() {
    const wasExpanded = expanded.value
    expanded.value = Boolean(stage.value && document.fullscreenElement === stage.value) || fallbackExpanded.value
    if (wasExpanded !== expanded.value) nextTick(() => restoreFocus())
  }
  async function toggleFullscreen() {
    const element = stage.value
    if (!element || fullscreenPending) return
    if (fallbackExpanded.value) {
      fallbackExpanded.value = false
      onFullscreenChange()
      return
    }
    fullscreenPending = true
    try {
      if (document.fullscreenElement === element) {
        await document.exitFullscreen()
      } else if (element.requestFullscreen) {
        try { await element.requestFullscreen() } catch { fallbackExpanded.value = true }
      } else {
        fallbackExpanded.value = true
      }
      onFullscreenChange()
    } catch {
      notify('暂时无法退出全屏，请按 Esc 返回')
    } finally {
      fullscreenPending = false
    }
  }
  function onKey(event) {
    if (event.key === 'Escape' && fallbackExpanded.value) {
      event.preventDefault()
      toggleFullscreen()
    }
  }

  onMounted(() => {
    wideMedia = window.matchMedia('(min-width: 1100px)')
    syncPreviewLayout()
    wideMedia.addEventListener('change', syncPreviewLayout)
    document.addEventListener('fullscreenchange', onFullscreenChange)
    window.addEventListener('keydown', onKey)
  })
  onBeforeUnmount(() => {
    wideMedia?.removeEventListener('change', syncPreviewLayout)
    document.removeEventListener('fullscreenchange', onFullscreenChange)
    window.removeEventListener('keydown', onKey)
  })
  return { expanded, fallbackExpanded, widePreview, catalogOpen, configOpen, setPanel, togglePanel, toggleFullscreen }
}
