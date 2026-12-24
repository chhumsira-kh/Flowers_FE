<script setup>
import { computed, onBeforeUnmount, ref } from 'vue'
import {
  FolderTree,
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
  categories: {
    type: Array,
    default: () => [],
  },
  products: {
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

const showFormModal = ref(false)
const editingId = ref(null)
const saving = ref(false)
const formError = ref('')

const form = ref({
  name: '',
  description: '',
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

const filteredCategories = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  if (!q) return props.categories

  return props.categories.filter((cat) => {
    return (
      String(cat.name || cat.title || '').toLowerCase().includes(q) ||
      String(cat.description || '').toLowerCase().includes(q)
    )
  })
})

function getCategoryId(cat) {
  return cat?.id ?? cat?._id
}

function getProductCount(cat) {
  const targetId = String(getCategoryId(cat))
  return props.products.filter(
    (product) => String(product.category_id ?? product.category?.id ?? '') === targetId
  ).length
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
    description: '',
  }
  showFormModal.value = true
}

function openEditModal(cat) {
  editingId.value = getCategoryId(cat)
  formError.value = ''
  clearObjectUrl()
  imageFile.value = null
  existingImageUrl.value = cat.image || cat.image_url || ''
  imagePreview.value = existingImageUrl.value
  if (fileInputRef.value) fileInputRef.value.value = ''
  form.value = {
    name: cat.name || cat.title || '',
    description: cat.description || '',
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

  if (!name) {
    formError.value = 'Category name is required.'
    return
  }

  const formData = new FormData()
  formData.append('name', name)
  formData.append('description', form.value.description.trim())

  if (imageFile.value) {
    formData.append('image', imageFile.value)
  }

  saving.value = true
  try {
    if (isEditing.value) {
      await productService.updateCategory(editingId.value, formData)
      toast.show('Category updated successfully.', 'success')
    } else {
      await productService.createCategory(formData)
      toast.show('Category created successfully.', 'success')
    }
    clearObjectUrl()
    imageFile.value = null
    imagePreview.value = ''
    existingImageUrl.value = ''
    showFormModal.value = false
    editingId.value = null
    emit('refresh')
  } catch (err) {
    formError.value = err?.message || 'Failed to save category.'
  } finally {
    saving.value = false
  }
}

function openDeleteModal(cat) {
  deleteTarget.value = cat
  deleteError.value = ''
}

function closeDeleteModal() {
  if (deleting.value) return
  deleteTarget.value = null
  deleteError.value = ''
}

async function confirmDelete() {
  if (!deleteTarget.value) return
  const id = getCategoryId(deleteTarget.value)
  deleting.value = true
  deleteError.value = ''

  try {
    await productService.deleteCategory(id)
    toast.show('Category deleted successfully.', 'info')
    deleteTarget.value = null
    emit('refresh')
  } catch (err) {
    deleteError.value = err?.message || 'Failed to delete category.'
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
        <h2 class="serif text-xl font-semibold text-[#252525]">All Categories</h2>
        <p class="mt-0.5 text-xs text-[#7f8678]">
          {{ filteredCategories.length }} of {{ categories.length }} categories in database
        </p>
      </div>

      <button
        @click="openCreateModal"
        class="inline-flex items-center justify-center gap-2 rounded-full bg-flora-dark px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-flora-green"
      >
        <Plus :size="15" />
        <span>Add Category</span>
      </button>
    </div>

    <!-- Search -->
    <div class="relative mb-5 max-w-md">
      <Search :size="16" class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#92978b]" />
      <input
        v-model="searchQuery"
        type="text"
        placeholder="Search categories..."
        class="w-full rounded-2xl border border-[#e6e8df] bg-[#fafaf6] py-2.5 pl-10 pr-4 text-sm text-[#252525] outline-none transition placeholder:text-[#92978b] focus:border-flora-green focus:bg-white"
      />
    </div>

    <!-- States -->
    <div v-if="loading" class="py-10 text-center text-sm text-[#7f8678]">
      Loading categories...
    </div>

    <div v-else-if="!filteredCategories.length" class="py-10 text-center text-sm text-[#7f8678]">
      No categories found.
    </div>

    <!-- Grid -->
    <div v-else class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <div
        v-for="cat in filteredCategories"
        :key="getCategoryId(cat)"
        class="flex items-center justify-between gap-3 rounded-2xl border border-[#ecebe2] bg-[#fafaf6] p-4 transition hover:border-flora-green/40"
      >
        <div class="flex min-w-0 items-center gap-3.5">
          <img
            v-if="cat.image || cat.image_url"
            :src="cat.image || cat.image_url"
            :alt="cat.name || 'Category'"
            class="h-12 w-12 shrink-0 rounded-xl bg-flora-light object-cover"
          />
          <div
            v-else
            class="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-flora-light text-flora-dark"
          >
            <FolderTree :size="20" />
          </div>
          <div class="min-w-0">
            <p class="truncate font-semibold text-[#252525]">
              {{ cat.name || cat.title || 'Untitled' }}
            </p>
            <p v-if="cat.description" class="truncate text-xs text-[#7f8678]">
              {{ cat.description }}
            </p>
            <p class="mt-0.5 text-[11px] font-medium text-flora-green">
              {{ getProductCount(cat) }} {{ getProductCount(cat) === 1 ? 'product' : 'products' }}
            </p>
          </div>
        </div>

        <div class="flex shrink-0 items-center gap-1">
          <button
            @click="openEditModal(cat)"
            title="Edit category"
            aria-label="Edit category"
            class="grid h-8 w-8 place-items-center rounded-lg border border-[#e6e8df] bg-white text-flora-dark transition hover:border-flora-green hover:bg-flora-light"
          >
            <Pencil :size="14" />
          </button>
          <button
            @click="openDeleteModal(cat)"
            title="Delete category"
            aria-label="Delete category"
            class="grid h-8 w-8 place-items-center rounded-lg border border-[#f0d3d3] bg-white text-[#a64b4b] transition hover:bg-[#fff5f5]"
          >
            <Trash2 :size="14" />
          </button>
        </div>
      </div>
    </div>
  </section>

  <!-- Create / Edit Category Modal -->
  <Teleport to="body">
    <div
      v-if="showFormModal"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]"
      @click.self="closeFormModal"
    >
      <div class="w-full max-w-md rounded-[26px] border border-[#ecebe2] bg-white p-6 soft-shadow sm:p-7">
        <div class="mb-5 flex items-center justify-between">
          <div>
            <p class="text-[10px] font-bold uppercase tracking-[0.2em] text-flora-green">
              {{ isEditing ? 'Update Group' : 'New Group' }}
            </p>
            <h3 class="serif text-2xl font-semibold text-[#252525]">
              {{ isEditing ? 'Edit Category' : 'Add Category' }}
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
            <label class="mb-1.5 block text-xs font-semibold text-[#4b5046]">Category Name *</label>
            <input
              v-model="form.name"
              type="text"
              required
              placeholder="e.g. Bouquets"
              class="w-full rounded-2xl border border-[#e6e8df] bg-[#fafaf6] px-4 py-2.5 text-sm text-[#252525] outline-none transition focus:border-flora-green focus:bg-white"
            />
          </div>

          <div>
            <label class="mb-1.5 block text-xs font-semibold text-[#4b5046]">Category Image</label>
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
                  Current category image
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
              placeholder="Optional description..."
              class="w-full resize-none rounded-2xl border border-[#e6e8df] bg-[#fafaf6] px-4 py-2.5 text-sm text-[#252525] outline-none transition focus:border-flora-green focus:bg-white"
            ></textarea>
          </div>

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
              <span>{{ isEditing ? 'Save Changes' : 'Create Category' }}</span>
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
        <h3 class="serif text-xl font-semibold text-[#252525]">Delete Category?</h3>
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
