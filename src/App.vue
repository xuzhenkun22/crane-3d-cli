  <script setup>
  import { Check } from '@lucide/vue'
  import { computed, nextTick, onBeforeUnmount, ref } from 'vue'
  import CatalogPanel from './catalog/CatalogPanel.vue'
  import ConfigPanel from './configuration/ConfigPanel.vue'
  import { useSelection } from './configuration/useSelection.js'
  import { useSelectionExport } from './export/useSelectionExport.js'
  import ActionToolbar from './preview/ActionToolbar.vue'
  import CraneViewer from './preview/CraneViewer.vue'
  import PaneToggle from './preview/PaneToggle.vue'
  import PreviewHeader from './preview/PreviewHeader.vue'
  import ViewToolbar from './preview/ViewToolbar.vue'
  import { usePreviewLayout } from './preview/usePreviewLayout.js'
  import { actionsFor } from './three/modelRules.js'

  const message = ref('')
  let messageTimer
  function notify(text) {
    message.value = text
    clearTimeout(messageTimer)
    messageTimer = setTimeout(() => { message.value = '' }, 2200)
  }
  onBeforeUnmount(() => clearTimeout(messageTimer))

  const selection = useSelection(notify)
  const { productId, product, config, currentModel, busy, form } = selection
  const stage = ref(null), viewer = ref(null), actionToolbar = ref(null), focusRegion = ref(null)
  const { expanded, fallbackExpanded, widePreview, catalogOpen, configOpen, setPanel, togglePanel, toggleFullscreen } =
    usePreviewLayout({ stage, notify, restoreFocus: () => actionToolbar.value?.focusFullscreenButton() })
  const actions = computed(() => actionsFor(product.value, config.value))
  const action = ref('all'), mode = ref('iso')
  const rotating = ref(false), playing = ref(false), annotated = ref(false)
  const { exportingImage, gifProgress, exportSelection, exportImage, exportGif } =
    useSelectionExport({ productId, product, config, action, actions, viewer, busy, validateSelection, notify })

  function resetAction() {
    playing.value = false
    action.value = 'all'
  }
  function selectProduct(item) {
    if (!selection.selectProduct(item)) return
    mode.value = 'iso'
    rotating.value = false
    resetAction()
  }
  function changeOption(key, value) {
    selection.updateOption(key, value)
    resetAction()
  }
  function reset() {
    selection.resetSelection()
    resetAction()
    viewer.value?.resetMotion()
    notify('已恢复当前产品的默认配置')
  }
  function setView(id) {
    rotating.value = false
    mode.value = id
    viewer.value?.onView(id)
  }
  function validateSelection() {
    if (selection.validate()) return true
    setPanel('config', true)
    // 先展开窄屏面板，再将焦点移到第一处出错的输入框。
    nextTick(() => document.getElementById(selection.firstInvalidId())?.focus())
    notify('请先修正配置中标出的输入')
    return false
  }
</script>

  <template>
    <main class="shell" id="workspace">
      <section id="preview" ref="stage" class="stage panel"
        :class="{ 'stage-expanded': expanded, 'stage-wide': widePreview }"
        :role="fallbackExpanded ? 'dialog' : undefined" :aria-modal="fallbackExpanded ? true : undefined"
        aria-label="三维预览">
        <PreviewHeader :product="product" :current-model="currentModel" />
        <div class="scene">
          <ActionToolbar ref="actionToolbar" v-model:action="action" v-model:playing="playing" :actions="actions"
            :gif-progress="gifProgress" :exporting-image="exportingImage" :busy="busy" :expanded="expanded"
            @export-gif="exportGif" @export-image="exportImage" @export-selection="exportSelection"
            @toggle-fullscreen="toggleFullscreen" />
          <div class="scene-body" :class="{ 'with-catalog': catalogOpen, 'with-config': configOpen }">
            <CraneViewer ref="viewer" :product="product" :config="config" :rotating="rotating" :playing="playing"
              :action="action" :annotated="annotated" :focus-region="focusRegion" />
            <div ref="focusRegion" class="preview-safe-region" aria-hidden="true"></div>
            <div class="preview-overlays">
              <PaneToggle panel="catalog" :open="catalogOpen" @toggle="togglePanel('catalog')" />
              <CatalogPanel v-show="catalogOpen" :product="product" @select="selectProduct" />
              <PaneToggle panel="config" :open="configOpen" @toggle="togglePanel('config')" />
              <ConfigPanel v-show="configOpen" :product="product" :form="form" @reset="reset" @option="changeOption"
                @parameter="selection.updateParameter" @color="selection.updateColor" @text="selection.updateText"
                @upload="selection.uploadLogo" @remove-logo="selection.removeLogo" />
            </div>
          </div>
        </div>
        <ViewToolbar v-model:rotating="rotating" v-model:annotated="annotated" :mode="mode" @view="setView"
          @zoom="viewer?.zoom($event)" />
        <div class="toast" role="status" :class="{ visible: message }">
          <Check :size="15" />{{ message }}
        </div>
      </section>
    </main>
  </template>
