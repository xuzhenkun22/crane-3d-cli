                <script setup>
                import { Check, ImagePlus, Type, X } from '@lucide/vue';
                import { ref } from 'vue';

                defineProps({ config: Object, palette: Array, colorDraft: String, colorError: String, busy: Boolean, error: String })
                const emit = defineEmits(['color', 'text', 'upload', 'remove-logo'])
                const fileInput = ref(null)

                function onLogoChange(event) {
                  const file = event.target.files?.[0]
                  event.target.value = ''
                  if (file) emit('upload', file)
                }
</script>

                <template>
                  <section class="config-section brand-section">
                    <h3><b>02</b> 外观定制</h3>
                    <div class="paint-row"><span>设备涂装</span>
                      <div class="swatches" role="group" aria-label="设备涂装"><button v-for="color in palette"
                          :key="color.value" type="button" class="swatch" :style="{ '--swatch-color': color.value }"
                          :aria-label="color.name" :title="color.name" :aria-pressed="config.color === color.value"
                          @click="emit('color', color.value, true)">
                          <Check v-if="config.color === color.value" :size="13" :stroke-width="2.8" />
                        </button></div>
                    </div>
                    <div class="field hex-field"><label for="paint-hex">自定义色码 <small>HEX</small></label><span
                        class="text-wrap"><input type="color" aria-label="选择自定义颜色" :value="config.color"
                          @input="emit('color', $event.target.value, true)" /><input id="paint-hex" type="text"
                          autocomplete="off" spellcheck="false" maxlength="7" placeholder="#RRGGBB" :value="colorDraft"
                          :aria-invalid="Boolean(colorError)" :aria-describedby="colorError ? 'paint-error' : null"
                          @input="emit('color', $event.target.value)" @blur="emit('color', $event.target.value, true)"
                          @keydown.enter.prevent="emit('color', $event.target.value, true)" /></span><small
                        v-if="colorError" id="paint-error" class="error">{{ colorError }}</small></div>
                    <label class="field brand-field" for="brand-text"><span>品牌文字<span class="counter">{{
                      config.text.length }}/24</span></span><span class="text-wrap">
                        <Type :size="15" /><input id="brand-text" :value="config.text"
                          @input="emit('text', $event.target.value)" maxlength="24" placeholder="输入设备展示文字" />
                      </span></label>
                    <div class="field upload-field">
                      <span>品牌 Logo <small class="optional">选填</small></span>
                      <input ref="fileInput" class="visually-hidden" tabindex="-1" type="file"
                        accept="image/png,image/jpeg,image/webp" aria-label="上传品牌 Logo" @change="onLogoChange" />
                      <div v-if="config.logo" class="upload filled"><img :src="config.logo" alt="Logo 预览" /><button
                          class="logo-name" type="button" title="更换 Logo" @click="fileInput?.click()">{{ config.logoName
                          }}</button><button class="icon-button" type="button" aria-label="移除 Logo"
                          @click="emit('remove-logo')">
                          <X :size="16" />
                        </button></div>
                      <button v-else class="upload upload-button" type="button" :disabled="busy"
                        @click="fileInput?.click()">
                        <ImagePlus :size="17" /><span>{{ busy ? '正在读取图片…' : '上传 Logo' }}</span><small>PNG / JPG / WebP ·
                          4 MB</small>
                      </button>
                      <small v-if="error" class="error" role="alert">{{ error }}</small>
                    </div>
                  </section>
                </template>
