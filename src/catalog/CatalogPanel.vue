<script setup>
import { ArrowRight, Check, ChevronDown, Layers3, Search } from '@lucide/vue'
import { computed, ref, watch } from 'vue'
import ProductGlyph from './ProductGlyph.vue'
import { CATEGORIES, matchesProduct, PRODUCTS } from './products.js'

const props = defineProps({ product: { type: Object, required: true } })
const emit = defineEmits(['select'])
const categoryId = ref(props.product.categoryId), seriesId = ref(props.product.seriesId), query = ref('')
const category = computed(() => CATEGORIES.find(c => c.id === categoryId.value))
const searching = computed(() => Boolean(query.value.trim()))
const visibleProducts = computed(() => PRODUCTS.filter(item => searching.value
  ? matchesProduct(item, query.value)
  : item.categoryId === categoryId.value && item.seriesId === seriesId.value))
const productList = ref(null)
watch(visibleProducts, () => {
  if (productList.value) productList.value.scrollTop = 0
}, { flush: 'post' })

function changeCategory() {
  const active = props.product
  seriesId.value = active.categoryId === categoryId.value ? active.seriesId : category.value.series[0].id
}
function selectProduct(item) {
  categoryId.value = item.categoryId
  seriesId.value = item.seriesId
  emit('select', item)
}
</script>

<template>
  <section class="catalog panel" id="products" aria-labelledby="catalog-title">
    <div class="catalog-header">
      <Layers3 :size="17" />
      <h2 id="catalog-title">产品系列</h2>
      <span class="catalog-total">{{ PRODUCTS.length }} 个型号</span>
    </div>
    <div class="catalog-filters">
      <label class="field catalog-search"><span>全目录搜索</span><span class="text-wrap">
          <Search :size="15" /><input v-model="query" type="search" placeholder="输入型号、产品名或别名" />
        </span></label>
      <label class="field"><span>01 · 产品类别</span><span class="select-wrap"><select v-model="categoryId"
            :disabled="searching" @change="changeCategory">
            <option v-for="item in CATEGORIES" :key="item.id" :value="item.id">{{ item.name }}</option>
          </select>
          <ChevronDown :size="14" />
        </span></label>
      <label class="field"><span>02 · 结构系列</span><span class="select-wrap"><select v-model="seriesId"
            :disabled="searching">
            <option v-for="item in category.series" :key="item.id" :value="item.id">{{ item.name }}</option>
          </select>
          <ChevronDown :size="14" />
        </span></label>
    </div>
    <div class="catalog-results">
      <p id="catalog-results-title" class="catalog-note" aria-live="polite">{{ searching ? '搜索结果' : '03 · 具体型号' }} <strong>{{ visibleProducts.length }}</strong></p>
      <div v-if="visibleProducts.length" ref="productList" class="product-list" role="group"
        aria-labelledby="catalog-results-title">
        <button v-for="item in visibleProducts" :key="item.id" type="button" class="product-card"
          :class="{ selected: item.id === product.id }" :aria-pressed="item.id === product.id"
          @click="selectProduct(item)">
          <span class="product-card-head"><span class="product-code">{{ item.code }}</span>
            <Check v-if="item.id === product.id" class="product-selected" :size="14" />
            <ArrowRight v-else class="product-arrow" :size="14" />
          </span>
          <ProductGlyph
            :kind="item.model.kind === 'bridge' ? (item.model.double ? 'double' : 'single') : item.model.kind"
            :color="item.color" />
          <span class="product-caption"><strong>{{ item.name }}</strong><small>{{ item.seriesName
              }}</small></span>
        </button>
      </div>
      <p v-else class="catalog-empty">未找到匹配的型号，请试试其他关键词。</p>
    </div>
    <div class="catalog-current">
      <span>当前型号</span><strong>{{ product.code }}</strong><span class="catalog-current-name"
        :title="product.name">{{ product.name }}</span>
    </div>
  </section>
</template>
