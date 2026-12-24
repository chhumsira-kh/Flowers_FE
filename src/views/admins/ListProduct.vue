<script setup>
import { computed, onBeforeUnmount, ref } from 'vue'
import {
  Leaf,
  Plus,
  Pencil,
  Trash2,
  Search,
  X,
  AlertCircle,
  Loader2,
  Upload,
} from 'lucide-vue-next'
import productService from '../../services/productService'
import { useToastStore } from '../../stores/toastStore'

const props = defineProps({
  products: {
    type: Array,
    default: () => [],
  },
  categories: {
    type: Array,
    default: () => [],
  },
  loading: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['refresh'])
const toast = useToastStore()

const searchQuery = ref('')
const selectedCategoryFilter = ref('all')

const showFormModal = ref(false)
const editingId = ref(null)
const saving = ref(false)
const formError = ref('')

const form = ref({
  name: '',
  category_id: '',
  price: '',
  description: '',
  is_active: true,
})

const imageFile = ref(null)
const imagePreview = ref('')
const existingImageUrl = ref('')
const fileInputRef = ref(null)
let objectUrl = null

function clearObjectUrl() {
  if (objectUrl) {
    URL.revokeObjectURL(objectUrl)
    objectUrl = null
  }
}

onBeforeUnmount(() => {
  clearObjectUrl()
})

function handleFileChange(event) {
  const file = event.target.files?.[0]
  if (!file) return

  if (!file.type.startsWith('image/')) {
    formError.value = 'Please select a valid image file.'
    event.target.value = ''
    return
  }

  formError.value = ''
  clearObjectUrl()
  imageFile.value = file
  objectUrl = URL.createObjectURL(file)
  imagePreview.value = objectUrl
}

function removeSelectedImage() {
  clearObjectUrl()
  imageFile.value = null
  imagePreview.value = existingImageUrl.value || ''
  if (fileInputRef.value) {
    fileInputRef.value.value = ''
  }
}

function formatFileSize(bytes) {
  if (!bytes) return ''
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

const deleteTarget = ref(null)
const deleting = ref(false)
const deleteError = ref('')

const isEditing = computed(() => editingId.value !== null)

const filteredProducts = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  const catFilter = String(selectedCategoryFilter.value)

  return props.products.filter((product) => {
    const matchesQuery =
      !q ||
      String(product.name || product.title || '').toLowerCase().includes(q) ||
      String(product.description || '').toLowerCase().includes(q)

    const matchesCategory =
      catFilter === 'all' ||
      String(product.category_id ?? product.category?.id ?? '') === catFilter

    return matchesQuery && matchesCategory
  })
})

function getCategoryName(product) {
  if (product?.category?.name) return product.category.name
  if (typeof product?.category === 'string') return product.category
  if (product?.category_name) return product.category_name
  const match = props.categories.find(
    (cat) => String(cat.id ?? cat._id) === String(product?.category_id)
  )
  return match?.name || 'Uncategorized'
}

function formatPrice(value) {
  const num = Number(value || 0)
  return `$${num.toFixed(2)}`
}

function getProductId(product) {
  return product?.id ?? product?._id
}

function openCreateModal() {
  editingId.value = null
  formError.value = ''
  clearObjectUrl()
  imageFile.value = null
  existingImageUrl.value = ''
  imagePreview.value = ''
  if (fileInputRef.value) fileInputRef.value.value = ''
  form.value = {
    name: '',
    category_id: props.categories[0]?.id ?? props.categories[0]?._id ?? '',
    price: '',
    description: '',
    is_active: true,
  }
  showFormModal.value = true
}

function openEditModal(product) {
  editingId.value = getProductId(product)
  formError.value = ''
  clearObjectUrl()
  imageFile.value = null
  existingImageUrl.value = product.image_url || product.image || ''
  imagePreview.value = existingImageUrl.value
  if (fileInputRef.value) fileInputRef.value.value = ''
  form.value = {
    name: product.name || product.title || '',
    category_id: product.category_id ?? product.category?.id ?? '',
    price: product.price ?? '',
    description: product.description || '',
    is_active: product.is_active !== false,
  }
  showFormModal.value = true
}

function closeFormModal() {
  if (saving.value) return
  clearObjectUrl()
  imageFile.value = null
  imagePreview.value = ''
  existingImageUrl.value = ''
  showFormModal.value = false
  editingId.value = null
  formError.value = ''
}

async function handleSubmit() {
  formError.value = ''
  const name = form.value.name.trim()
  const price = Number(form.value.price)

  if (!name) {
    formError.value = 'Product name is required.'
    return
  }
  if (!Number.isFinite(price) || price < 0) {
    formError.value = 'Please enter a valid price.'
    return
  }

  const formData = new FormData()
  formData.append('name', name)
  formData.append('price', String(price))
  formData.append('description', form.value.description.trim())
  formData.append('is_active', String(Boolean(form.value.is_active)))

  if (form.value.category_id !== '' && form.value.category_id !== null) {
    formData.append('category_id', String(form.value.category_id))
  }

  if (imageFile.value) {
    formData.append('image', imageFile.value)
  }

  saving.value = true
  try {
    if (isEditing.value) {
      await productService.updateProduct(editingId.value, formData)
      toast.show('Product updated successfully.', 'success')
    } else {
      await productService.createProduct(formData)
      toast.show('Product created successfully.', 'success')
    }
    clearObjectUrl()
    imageFile.value = null
    imagePreview.value = ''
    existingImageUrl.value = ''
    showFormModal.value = false
    editingId.value = null
    emit('refresh')
  } catch (err) {
    formError.value = err?.message || 'Failed to save product.'
  } finally {
    saving.value = false
  }
}

function openDeleteModal(product) {
  deleteTarget.value = product
  deleteError.value = ''
}

function closeDeleteModal() {
  if (deleting.value) return
  deleteTarget.value = null
  deleteError.value = ''
}

async function confirmDelete() {
  if (!deleteTarget.value) return
  const id = getProductId(deleteTarget.value)
  deleting.value = true
  deleteError.value = ''

  try {
    await productService.deleteProduct(id)
    toast.show('Product deleted successfully.', 'info')
    deleteTarget.value = null
    emit('refresh')
  } catch (err) {
    deleteError.value = err?.message || 'Failed to delete product.'
  } finally {
    deleting.value = false
  }
}
</script>

<template>
  <section class="rounded-[26px] border border-[#ecebe2] bg-white p-5 soft-shadow sm:p-7">
    <!-- Header -->
    <div class="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 class="serif text-xl font-semibold text-[#252525]">All Products</h2>
        <p class="mt-0.5 text-xs text-[#7f8678]">
          {{ filteredProducts.length }} of {{ products.length }} items in database
        </p>
      </div>

      <button
        @click="openCreateModal"
        class="inline-flex items-center justify-center gap-2 rounded-full bg-flora-dark px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-flora-green"
      >
        <Plus :size="15" />
        <span>Add Product</span>
      </button>
    </div>

    <!-- Filters -->
    <div class="mb-5 flex flex-col gap-3 sm:flex-row">
      <div class="relative flex-1">
        <Search :size="16" class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#92978b]" />
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Search products by name or description..."
          class="w-full rounded-2xl border border-[#e6e8df] bg-[#fafaf6] py-2.5 pl-10 pr-4 text-sm text-[#252525] outline-none transition placeholder:text-[#92978b] focus:border-flora-green focus:bg-white"
        />
      </div>

      <select
        v-model="selectedCategoryFilter"
        class="rounded-2xl border border-[#e6e8df] bg-[#fafaf6] px-4 py-2.5 text-sm text-[#252525] outline-none transition focus:border-flora-green focus:bg-white sm:w-48"
      >
        <option value="all">All categories</option>
        <option
          v-for="cat in categories"
          :key="cat.id ?? cat._id"
          :value="cat.id ?? cat._id"
        >
          {{ cat.name || cat.title }}
        </option>
      </select>
    </div>

    <!-- States -->
    <div v-if="loading" class="py-10 text-center text-sm text-[#7f8678]">
      Loading products...
    </div>

    <div v-else-if="!filteredProducts.length" class="py-10 text-center text-sm text-[#7f8678]">
      No products found.
    </div>

    <!-- Table -->
    <div v-else class="overflow-x-auto">
      <table class="w-full min-w-[680px] text-left text-sm">
        <thead>
          <tr class="border-b border-[#f0f0e9] text-[11px] font-bold uppercase tracking-[0.12em] text-[#92978b]">
            <th class="pb-3 pr-4">Product</th>
            <th class="pb-3 pr-4">Category</th>
            <th class="pb-3 pr-4">Price</th>
            <th class="pb-3 pr-4">Status</th>
            <th class="pb-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-[#f5f5ef]">
          <tr
            v-for="product in filteredProducts"
            :key="getProductId(product)"
            class="hover:bg-[#fafaf6]"
          >
            <td class="py-3.5 pr-4">
              <div class="flex items-center gap-3">
                <img
                  v-if="product.image_url || product.image"
                  :src="product.image_url || product.image"
                  :alt="product.name || 'Product'"
                  class="h-11 w-11 shrink-0 rounded-xl bg-flora-light object-cover"
                />
                <div
                  v-else
                  class="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-flora-light text-flora-dark"
                >
                  <Leaf :size="16" />
                </div>
                <div class="min-w-0 max-w-[260px]">
                  <p class="truncate font-medium text-[#252525]">
                    {{ product.name || product.title || 'Untitled' }}
                  </p>
                  <p v-if="product.description" class="truncate text-xs text-[#7f8678]">
                    {{ product.description }}
                  </p>
                </div>
              </div>
            </td>
            <td class="py-3.5 pr-4 text-[#6b7064]">{{ getCategoryName(product) }}</td>
            <td class="py-3.5 pr-4 font-semibold text-flora-dark">{{ formatPrice(product.price) }}</td>
            <td class="py-3.5 pr-4">
              <span
                class="inline-flex rounded-full px-2.5 py-1 text-xs font-semibold"
                :class="
                  product.is_active === false
                    ? 'bg-[#fceeee] text-[#a64b4b]'
                    : 'bg-flora-light text-flora-dark'
                "
              >
                {{ product.is_active === false ? 'Inactive' : 'Active' }}
              </span>
            </td>
            <td class="py-3.5 text-right">
              <div class="inline-flex items-center gap-1.5">
                <button
                  @click="openEditModal(product)"
                  title="Edit product"
                  aria-label="Edit product"
                  class="grid h-8 w-8 place-items-center rounded-lg border border-[#e6e8df] bg-white text-flora-dark transition hover:border-flora-green hover:bg-flora-light"
                >
                  <Pencil :size="14" />
                </button>
                <button
                  @click="openDeleteModal(product)"
                  title="Delete product"
                  aria-label="Delete product"
                  class="grid h-8 w-8 place-items-center rounded-lg border border-[#f0d3d3] bg-white text-[#a64b4b] transition hover:bg-[#fff5f5]"
                >
                  <Trash2 :size="14" />
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>

  <!-- Create / Edit Product Modal -->
  <Teleport to="body">
    <div
      v-if="showFormModal"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]"
      @click.self="closeFormModal"
    >
      <div class="w-full max-w-lg rounded-[26px] border border-[#ecebe2] bg-white p-6 soft-shadow sm:p-7 max-h-[90vh] overflow-y-auto">
        <div class="mb-5 flex items-center justify-between">
          <div>
            <p class="text-[10px] font-bold uppercase tracking-[0.2em] text-flora-green">
              {{ isEditing ? 'Update Item' : 'New Item' }}
            </p>
            <h3 class="serif text-2xl font-semibold text-[#252525]">
              {{ isEditing ? 'Edit Product' : 'Add Product' }}
            </h3>
          </div>
          <button
            @click="closeFormModal"
            aria-label="Close modal"
            class="grid h-9 w-9 place-items-center rounded-xl text-[#7f8678] transition hover:bg-flora-light hover:text-flora-dark"
          >
            <X :size="18" />
          </button>
        </div>

        <div
          v-if="formError"
          role="alert"
          class="mb-4 flex items-center gap-2 rounded-2xl border border-[#f0d3d3] bg-[#fff5f5] px-4 py-2.5 text-xs text-[#a64b4b]"
        >
          <AlertCircle :size="15" class="shrink-0" />
          <span>{{ formError }}</span>
        </div>

        <form @submit.prevent="handleSubmit" class="space-y-4">
          <div>
            <label class="mb-1.5 block text-xs font-semibold text-[#4b5046]">Product Name *</label>
            <input
              v-model="form.name"
              type="text"
              required
              placeholder="e.g. Pink Rose Bouquet"
              class="w-full rounded-2xl border border-[#e6e8df] bg-[#fafaf6] px-4 py-2.5 text-sm text-[#252525] outline-none transition focus:border-flora-green focus:bg-white"
            />
          </div>

          <div class="grid gap-4 sm:grid-cols-2">
            <div>
              <label class="mb-1.5 block text-xs font-semibold text-[#4b5046]">Category</label>
              <select
                v-model="form.category_id"
                class="w-full rounded-2xl border border-[#e6e8df] bg-[#fafaf6] px-4 py-2.5 text-sm text-[#252525] outline-none transition focus:border-flora-green focus:bg-white"
              >
                <option value="">Uncategorized</option>
                <option
                  v-for="cat in categories"
                  :key="cat.id ?? cat._id"
                  :value="cat.id ?? cat._id"
                >
                  {{ cat.name || cat.title }}
                </option>
              </select>
            </div>

            <div>
              <label class="mb-1.5 block text-xs font-semibold text-[#4b5046]">Price ($) *</label>
              <input
                v-model="form.price"
                type="number"
                step="0.01"
                min="0"
                required
                placeholder="29.99"
                class="w-full rounded-2xl border border-[#e6e8df] bg-[#fafaf6] px-4 py-2.5 text-sm text-[#252525] outline-none transition focus:border-flora-green focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label class="mb-1.5 block text-xs font-semibold text-[#4b5046]">Product Image</label>
            <input
              ref="fileInputRef"
              type="file"
              accept="image/*"
              class="hidden"
              @change="handleFileChange"
            />

            <div
              class="flex items-center gap-4 rounded-2xl border border-dashed border-[#cfd3c8] bg-[#fafaf6] p-3.5 transition hover:border-flora-green"
            >
              <img
                v-if="imagePreview"
                :src="imagePreview"
                alt="Preview"
                class="h-16 w-16 shrink-0 rounded-xl border border-[#e6e8df] bg-flora-light object-cover"
              />
              <div
                v-else
                class="grid h-16 w-16 shrink-0 place-items-center rounded-xl bg-flora-light text-flora-dark"
              >
                <Upload :size="20" />
              </div>

              <div class="min-w-0 flex-1">
                <p v-if="imageFile" class="truncate text-xs font-semibold text-[#252525]">
                  {{ imageFile.name }}
                </p>
                <p v-else-if="imagePreview" class="text-xs font-medium text-[#4b5046]">
                  Current product image
                </p>
                <p v-else class="text-xs font-medium text-[#4b5046]">
                  Choose an image from your device
                </p>

                <p class="mt-0.5 text-[11px] text-[#92978b]">
                  {{ imageFile ? formatFileSize(imageFile.size) : 'PNG, JPG, WEBP supported' }}
                </p>

                <div class="mt-2 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    @click="fileInputRef?.click()"
                    class="inline-flex items-center gap-1.5 rounded-full border border-[#e6e8df] bg-white px-3 py-1 text-[11px] font-semibold text-flora-dark transition hover:border-flora-green hover:bg-flora-light"
                  >
                    <Upload :size="12" />
                    <span>{{ imagePreview ? 'Change image' : 'Upload image' }}</span>
                  </button>

                  <button
                    v-if="imageFile"
                    type="button"
                    @click="removeSelectedImage"
                    class="rounded-full px-2.5 py-1 text-[11px] font-semibold text-[#a64b4b] transition hover:bg-[#fff5f5]"
                  >
                    Reset
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div>
            <label class="mb-1.5 block text-xs font-semibold text-[#4b5046]">Description</label>
            <textarea
              v-model="form.description"
              rows="3"
              placeholder="Write a short description..."
              class="w-full resize-none rounded-2xl border border-[#e6e8df] bg-[#fafaf6] px-4 py-2.5 text-sm text-[#252525] outline-none transition focus:border-flora-green focus:bg-white"
            ></textarea>
          </div>

          <label class="flex cursor-pointer items-center gap-2.5 pt-1 text-sm text-[#4b5046]">
            <input
              v-model="form.is_active"
              type="checkbox"
              class="h-4 w-4 rounded border-[#cfd3c8] text-flora-dark accent-flora-dark"
            />
            <span>Active (visible in store)</span>
          </label>

          <div class="flex items-center justify-end gap-2.5 pt-3">
            <button
              type="button"
              @click="closeFormModal"
              :disabled="saving"
              class="rounded-full border border-[#e6e8df] bg-white px-5 py-2.5 text-xs font-semibold text-[#6b7064] transition hover:bg-[#f6f7f2] disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="submit"
              :disabled="saving"
              class="inline-flex items-center gap-2 rounded-full bg-flora-dark px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-flora-green disabled:opacity-60"
            >
              <Loader2 v-if="saving" :size="14" class="animate-spin" />
              <span>{{ isEditing ? 'Save Changes' : 'Create Product' }}</span>
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Delete Confirmation Modal -->
    <div
      v-if="deleteTarget"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]"
      @click.self="closeDeleteModal"
    >
      <div class="w-full max-w-sm rounded-[26px] border border-[#ecebe2] bg-white p-6 soft-shadow">
        <div class="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-[#fceeee] text-[#a64b4b]">
          <Trash2 :size="20" />
        </div>
        <h3 class="serif text-xl font-semibold text-[#252525]">Delete Product?</h3>
        <p class="mt-1.5 text-sm text-[#6b7064]">
          Are you sure you want to delete
          <strong class="text-[#252525]">{{ deleteTarget.name || deleteTarget.title }}</strong>?
          This action cannot be undone.
        </p>

        <div
          v-if="deleteError"
          role="alert"
          class="mt-3 flex items-center gap-2 rounded-xl border border-[#f0d3d3] bg-[#fff5f5] px-3 py-2 text-xs text-[#a64b4b]"
        >
          <AlertCircle :size="14" class="shrink-0" />
          <span>{{ deleteError }}</span>
        </div>

        <div class="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            @click="closeDeleteModal"
            :disabled="deleting"
            class="rounded-full border border-[#e6e8df] bg-white px-4 py-2 text-xs font-semibold text-[#6b7064] transition hover:bg-[#f6f7f2] disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="button"
            @click="confirmDelete"
            :disabled="deleting"
            class="inline-flex items-center gap-2 rounded-full bg-[#a64b4b] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#8e3d3d] disabled:opacity-60"
          >
            <Loader2 v-if="deleting" :size="14" class="animate-spin" />
            <span>Delete</span>
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>
