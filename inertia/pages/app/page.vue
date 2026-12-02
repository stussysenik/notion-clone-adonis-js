<script setup lang="ts">
import { Head, Link, router, useForm } from '@inertiajs/vue3'
import { computed, nextTick, onMounted, ref, watch } from 'vue'

type Block = { id: number; type: string; content: { text?: string; checked?: boolean }; position: number }
type Page = { id: number; title: string; icon?: string | null; isFavorite?: boolean; blocks: Block[] }
type PageSummary = { id: number; title: string; icon?: string | null; isFavorite?: boolean }

const props = defineProps<{ page: Page; pages: PageSummary[] }>()

const titleForm = useForm({ title: props.page.title, icon: props.page.icon || '' })
const localBlocks = ref<Block[]>([])
const activeId = ref<number | null>(null)
const slash = ref<{ open: boolean; blockId: number | null; query: string; x: number; y: number }>({
  open: false, blockId: null, query: '', x: 0, y: 0,
})
const search = ref('')
const saveTimers = new Map<number, ReturnType<typeof setTimeout>>()
const blockRefs = new Map<number, HTMLElement>()

const blockTypes = [
  { type: 'paragraph', label: 'Text', hint: 'Plain text', icon: 'T' },
  { type: 'heading1', label: 'Heading 1', hint: 'Large heading', icon: 'H1' },
  { type: 'heading2', label: 'Heading 2', hint: 'Medium heading', icon: 'H2' },
  { type: 'heading3', label: 'Heading 3', hint: 'Small heading', icon: 'H3' },
  { type: 'bullet', label: 'Bulleted list', hint: 'Simple list', icon: '•' },
  { type: 'todo', label: 'To-do', hint: 'Track tasks', icon: '☐' },
  { type: 'quote', label: 'Quote', hint: 'Capture a quote', icon: '"' },
  { type: 'divider', label: 'Divider', hint: 'Visual separator', icon: '—' },
  { type: 'callout', label: 'Callout', hint: 'Highlighted note', icon: '!' },
]

const filteredPages = computed(() => {
  const q = search.value.trim().toLowerCase()
  if (!q) return props.pages
  return props.pages.filter((p) => (p.title || '').toLowerCase().includes(q))
})

const filteredSlash = computed(() => {
  const q = slash.value.query.toLowerCase()
  return blockTypes.filter((b) => b.label.toLowerCase().includes(q) || b.type.includes(q))
})

function syncFromProps() {
  localBlocks.value = [...(props.page.blocks || [])]
    .sort((a, b) => a.position - b.position)
    .map((b) => ({ ...b, content: { ...(b.content || {}) } }))
  titleForm.title = props.page.title
  titleForm.icon = props.page.icon || ''
}

watch(() => props.page.id, () => {
  syncFromProps()
  nextTick(() => {
    for (const b of localBlocks.value) {
      const el = blockRefs.get(b.id)
      if (el && el.innerText !== (b.content?.text || '')) el.innerText = b.content?.text || ''
    }
  })
}, { immediate: true })

function setBlockRef(id: number, el: unknown) {
  if (el instanceof HTMLElement) blockRefs.set(id, el)
  else blockRefs.delete(id)
}

function focusBlock(id: number, atEnd = true) {
  nextTick(() => {
    const el = blockRefs.get(id)
    if (!el) return
    el.focus()
    const sel = window.getSelection()
    const range = document.createRange()
    range.selectNodeContents(el)
    range.collapse(atEnd)
    sel?.removeAllRanges()
    sel?.addRange(range)
  })
}

function persistBlock(block: Block) {
  const existing = saveTimers.get(block.id)
  if (existing) clearTimeout(existing)
  saveTimers.set(block.id, setTimeout(async () => {
    await fetch(`/app/blocks/${block.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'X-XSRF-TOKEN': getXsrf() },
      body: JSON.stringify({ type: block.type, content: block.content, position: block.position }),
      credentials: 'same-origin',
    })
  }, 350))
}

function getXsrf() {
  const m = document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]+)/)
  return m ? decodeURIComponent(m[1]) : ''
}

function saveTitle() {
  if (titleForm.title === props.page.title && (titleForm.icon || '') === (props.page.icon || '')) return
  titleForm.patch(`/app/pages/${props.page.id}`, { preserveScroll: true, preserveState: true })
}

async function createPage() {
  router.post('/app/pages', { title: 'Untitled' })
}

async function addBlock(afterId?: number, type = 'paragraph') {
  const idx = afterId ? localBlocks.value.findIndex((b) => b.id === afterId) : localBlocks.value.length - 1
  const position = idx >= 0 ? idx + 1 : localBlocks.value.length
  const res = await fetch(`/app/pages/${props.page.id}/blocks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'X-XSRF-TOKEN': getXsrf() },
    body: JSON.stringify({ type, content: { text: '' }, position }),
    credentials: 'same-origin',
  })
  if (!res.ok) return
  const data = await res.json()
  const block: Block = { ...data.block, content: data.block.content || { text: '' } }
  localBlocks.value.splice(position, 0, block)
  localBlocks.value.forEach((b, i) => (b.position = i))
  await nextTick()
  focusBlock(block.id)
  return block
}

function onInput(block: Block, e: Event) {
  const el = e.target as HTMLElement
  const text = el.innerText.replace(/\n$/, '')
  if (text.startsWith('/')) {
    const rect = el.getBoundingClientRect()
    slash.value = { open: true, blockId: block.id, query: text.slice(1), x: rect.left, y: rect.bottom + 4 }
  } else if (slash.value.open && slash.value.blockId === block.id) {
    slash.value.open = false
  }
  block.content.text = text
  persistBlock(block)
}

async function applySlash(type: string) {
  const block = localBlocks.value.find((b) => b.id === slash.value.blockId)
  slash.value.open = false
  if (!block) return
  block.type = type
  block.content.text = ''
  const el = blockRefs.get(block.id)
  if (el) el.innerText = ''
  persistBlock(block)
  focusBlock(block.id)
}

async function onKeydown(block: Block, e: KeyboardEvent) {
  if (slash.value.open && slash.value.blockId === block.id) {
    if (e.key === 'Escape') { e.preventDefault(); slash.value.open = false; return }
    if (e.key === 'Enter') {
      const first = filteredSlash.value[0]
      if (first) { e.preventDefault(); await applySlash(first.type) }
      return
    }
  }
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault()
    await addBlock(block.id)
  }
  if (e.key === 'Backspace') {
    const text = (block.content.text || '')
    if (text.length === 0) {
      e.preventDefault()
      await removeBlock(block)
    }
  }
  if (e.key === 'ArrowUp') {
    const idx = localBlocks.value.findIndex((b) => b.id === block.id)
    if (idx > 0) { e.preventDefault(); focusBlock(localBlocks.value[idx - 1].id) }
  }
  if (e.key === 'ArrowDown') {
    const idx = localBlocks.value.findIndex((b) => b.id === block.id)
    if (idx < localBlocks.value.length - 1) { e.preventDefault(); focusBlock(localBlocks.value[idx + 1].id, false) }
  }
}

async function removeBlock(block: Block) {
  if (localBlocks.value.length <= 1) {
    block.content.text = ''
    const el = blockRefs.get(block.id)
    if (el) el.innerText = ''
    persistBlock(block)
    return
  }
  const idx = localBlocks.value.findIndex((b) => b.id === block.id)
  const prev = localBlocks.value[idx - 1]
  await fetch(`/app/blocks/${block.id}`, {
    method: 'DELETE',
    headers: { 'Accept': 'application/json', 'X-XSRF-TOKEN': getXsrf() },
    credentials: 'same-origin',
  })
  localBlocks.value.splice(idx, 1)
  localBlocks.value.forEach((b, i) => (b.position = i))
  if (prev) focusBlock(prev.id)
}

function toggleTodo(block: Block) {
  block.content.checked = !block.content.checked
  persistBlock(block)
}

function toggleFavorite() {
  router.patch(`/app/pages/${props.page.id}`, { isFavorite: !props.page.isFavorite }, { preserveScroll: true })
}

function archivePage() {
  if (!confirm('Archive this page?')) return
  router.delete(`/app/pages/${props.page.id}`)
}

function placeholder(type: string) {
  if (type === 'heading1') return 'Heading 1'
  if (type === 'heading2') return 'Heading 2'
  if (type === 'heading3') return 'Heading 3'
  if (type === 'bullet') return 'List item'
  if (type === 'todo') return 'To-do'
  if (type === 'quote') return 'Quote'
  if (type === 'callout') return 'Callout'
  return "Type '/' for commands"
}

onMounted(() => {
  if (localBlocks.value.length === 0) addBlock()
})
</script>

<template>
  <Head :title="page.title || 'Untitled'" />
  <div class="min-h-screen bg-[#fbfbfa] text-[#37352f]" @click="slash.open = false">
    <div class="mx-auto flex min-h-screen max-w-[1600px]">
      <!-- Sidebar -->
      <aside class="hidden w-[260px] shrink-0 flex-col border-r border-black/[0.06] bg-[#f7f7f5] md:flex">
        <div class="px-3 pt-3 pb-2">
          <div class="flex items-center justify-between px-2">
            <Link href="/app" class="text-[12px] font-semibold tracking-tight text-[#37352f] hover:text-black">Workspace</Link>
            <button class="rounded px-2 py-1 text-[12px] text-black/50 hover:bg-black/[0.04]" @click="createPage">New</button>
          </div>
          <input
            v-model="search"
            type="text"
            placeholder="Search pages..."
            class="mt-2 w-full rounded-md border border-black/[0.06] bg-white px-2.5 py-1.5 text-[13px] outline-none focus:border-black/15"
          />
        </div>
        <nav class="flex-1 space-y-0.5 overflow-y-auto px-3 pb-3">
          <Link
            v-for="p in filteredPages"
            :key="p.id"
            :href="`/app/pages/${p.id}`"
            class="flex items-center gap-2 rounded-md px-2 py-1.5 text-[14px] hover:bg-black/[0.04]"
            :class="p.id === page.id ? 'bg-black/[0.06] text-[#37352f]' : 'text-[#37352f]/85'"
          >
            <span class="w-5 shrink-0 text-center text-[14px]">{{ p.icon || '📄' }}</span>
            <span class="truncate">{{ p.title || 'Untitled' }}</span>
          </Link>
        </nav>
        <div class="border-t border-black/[0.06] px-3 py-2">
          <button class="w-full rounded-md px-2 py-1.5 text-left text-[13px] text-black/50 hover:bg-black/[0.04]" @click="router.post('/logout')">Log out</button>
        </div>
      </aside>

      <!-- Main -->
      <main class="flex-1 overflow-y-auto">
        <!-- Top bar -->
        <div class="flex items-center justify-between px-4 py-2 md:px-12">
          <div class="flex items-center gap-2 text-[13px] text-black/45">
            <Link href="/app" class="hover:text-black/70 md:hidden">← Workspace</Link>
            <span class="hidden md:inline">{{ page.icon || '📄' }} {{ page.title || 'Untitled' }}</span>
          </div>
          <div class="flex items-center gap-1">
            <button class="rounded px-2 py-1 text-[13px] text-black/45 hover:bg-black/[0.04] hover:text-black/70" @click="toggleFavorite">
              {{ page.isFavorite ? '★ Favorited' : '☆ Favorite' }}
            </button>
            <button class="rounded px-2 py-1 text-[13px] text-black/45 hover:bg-black/[0.04] hover:text-red-600" @click="archivePage">
              Archive
            </button>
          </div>
        </div>

        <div class="mx-auto max-w-[720px] px-6 pb-32 pt-12 md:px-12">
          <!-- Icon + Title -->
          <div class="mb-2">
            <input
              v-model="titleForm.icon"
              @blur="saveTitle"
              maxlength="4"
              placeholder="Add icon"
              class="mb-2 w-20 border-none bg-transparent p-0 text-[48px] leading-none outline-none placeholder:text-black/15"
            />
          </div>
          <input
            v-model="titleForm.title"
            @blur="saveTitle"
            @keydown.enter.prevent="() => localBlocks[0] && focusBlock(localBlocks[0].id)"
            class="w-full border-none bg-transparent p-0 text-[40px] font-bold leading-[1.2] tracking-tight text-[#37352f] outline-none placeholder:text-black/20"
            placeholder="Untitled"
          />

          <!-- Blocks -->
          <div class="mt-8 space-y-0.5">
            <div
              v-for="block in localBlocks"
              :key="block.id"
              class="group relative flex items-start gap-2 rounded-sm px-1 -mx-1"
              :class="activeId === block.id ? 'bg-black/[0.015]' : ''"
            >
              <!-- Gutter -->
              <div class="flex w-8 shrink-0 items-center justify-center pt-[3px] opacity-0 group-hover:opacity-100">
                <button
                  class="rounded px-1 text-[12px] text-black/25 hover:bg-black/[0.05] hover:text-black/50"
                  title="Delete block"
                  @click="removeBlock(block)"
                >⋮⋮</button>
              </div>

              <!-- Todo checkbox -->
              <button
                v-if="block.type === 'todo'"
                class="mt-[5px] flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded border text-[11px]"
                :class="block.content.checked ? 'border-[#2383e2] bg-[#2383e2] text-white' : 'border-black/25 text-transparent hover:border-black/40'"
                @click="toggleTodo(block)"
              >✓</button>

              <!-- Bullet -->
              <span v-if="block.type === 'bullet'" class="mt-[10px] h-[6px] w-[6px] shrink-0 rounded-full bg-[#37352f]/70"></span>

              <!-- Content -->
              <div v-if="block.type === 'divider'" class="w-full py-3">
                <div class="h-px bg-black/10"></div>
              </div>
              <div
                v-else
                :ref="(el) => setBlockRef(block.id, el)"
                contenteditable="true"
                spellcheck="true"
                :data-placeholder="placeholder(block.type)"
                class="block-editor min-h-[28px] w-full whitespace-pre-wrap break-words py-[3px] outline-none"
                :class="[
                  block.type === 'heading1' ? 'text-[30px] font-semibold leading-[1.3] tracking-tight' : '',
                  block.type === 'heading2' ? 'text-[24px] font-semibold leading-[1.3] tracking-tight' : '',
                  block.type === 'heading3' ? 'text-[20px] font-semibold leading-[1.4]' : '',
                  block.type === 'quote' ? 'border-l-[3px] border-[#37352f] pl-4 text-[16px] italic text-[#37352f]/80' : '',
                  block.type === 'callout' ? 'rounded-md bg-[#f1f1ef] px-3 py-2 text-[16px]' : '',
                  block.type === 'todo' && block.content.checked ? 'text-black/35 line-through' : '',
                  (!block.type || block.type === 'paragraph' || block.type === 'bullet' || block.type === 'todo') ? 'text-[16px] leading-7 text-[#37352f]' : '',
                ]"
                @focus="activeId = block.id"
                @blur="activeId = null"
                @input="onInput(block, $event)"
                @keydown="onKeydown(block, $event)"
              >{{ block.content?.text || '' }}</div>
            </div>
          </div>

          <button class="mt-4 flex items-center gap-2 rounded px-2 py-1.5 text-[14px] text-black/35 hover:bg-black/[0.04] hover:text-black/55" @click="addBlock(localBlocks[localBlocks.length - 1]?.id)">
            <span class="text-lg leading-none">+</span> Add a block
          </button>
        </div>
      </main>
    </div>

    <!-- Slash menu -->
    <div
      v-if="slash.open"
      class="fixed z-50 w-72 rounded-lg border border-black/10 bg-white p-1 shadow-[0_8px_30px_rgba(0,0,0,0.12)]"
      :style="{ left: slash.x + 'px', top: slash.y + 'px' }"
      @click.stop
    >
      <p class="px-2 py-1.5 text-[11px] font-medium uppercase tracking-[0.06em] text-black/35">Basic blocks</p>
      <button
        v-for="bt in filteredSlash"
        :key="bt.type"
        class="flex w-full items-center gap-3 rounded-md px-2 py-1.5 text-left hover:bg-black/[0.04]"
        @click="applySlash(bt.type)"
      >
        <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded border border-black/10 bg-white text-[12px] font-medium text-black/60">{{ bt.icon }}</span>
        <span>
          <span class="block text-[14px] text-[#37352f]">{{ bt.label }}</span>
          <span class="block text-[12px] text-black/40">{{ bt.hint }}</span>
        </span>
      </button>
      <p v-if="!filteredSlash.length" class="px-2 py-3 text-[13px] text-black/40">No matching blocks</p>
    </div>
  </div>
</template>

<style scoped>
.block-editor:empty::before {
  content: attr(data-placeholder);
  color: rgba(55, 53, 47, 0.35);
  pointer-events: none;
}
.block-editor:focus:empty::before {
  color: rgba(55, 53, 47, 0.25);
}
</style>
