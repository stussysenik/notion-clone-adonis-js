<script setup lang="ts">
import { Head, Link, router, useForm } from '@inertiajs/vue3'
import { computed } from 'vue'

type Block = { id: number; type: string; content: { text?: string }; position: number }
type Page = { id: number; title: string; icon?: string | null; blocks: Block[] }

const props = defineProps<{ page: Page; pages: Array<{ id: number; title: string; icon?: string | null }> }>()

const titleForm = useForm({ title: props.page.title, icon: props.page.icon || '' })

const orderedBlocks = computed(() => [...(props.page.blocks || [])].sort((a, b) => a.position - b.position))

function saveTitle() {
  titleForm.patch(`/app/pages/${props.page.id}`, { preserveScroll: true })
}

function updateBlock(block: Block, text: string) {
  router.patch(`/app/blocks/${block.id}`, { type: block.type, content: { text }, position: block.position }, { preserveScroll: true })
}

function addBlock() {
  const position = orderedBlocks.value.length
  router.post(`/app/pages/${props.page.id}/blocks`, { type: 'paragraph', content: { text: '' }, position }, { preserveScroll: true })
}

function deleteBlock(id: number) {
  router.delete(`/app/blocks/${id}`, { preserveScroll: true })
}
</script>

<template>
  <Head :title="page.title" />
  <div class="min-h-screen bg-white text-black">
    <div class="grid min-h-screen md:grid-cols-[260px_1fr]">
      <aside class="border-r border-black/10 px-4 py-5">
        <div class="flex items-center justify-between">
          <Link href="/app" class="text-[11px] font-medium tracking-[0.18em] text-black/45 uppercase">Workspace</Link>
          <button class="text-sm text-black/64 hover:text-black" @click="router.post('/app/pages', { title: 'Untitled' })">New</button>
        </div>
        <nav class="mt-6 space-y-1">
          <Link v-for="p in pages" :key="p.id" :href="`/app/pages/${p.id}`" class="block rounded px-2 py-1.5 text-sm hover:bg-black/5" :class="p.id === page.id ? 'bg-black/5 text-black' : 'text-black/72'">
            <span class="mr-2">{{ p.icon || '•' }}</span>{{ p.title }}
          </Link>
        </nav>
        <button class="mt-8 text-sm text-black/56 hover:text-black" @click="router.post('/logout')">Sign out</button>
      </aside>
      <main class="px-8 py-12 md:px-16">
        <div class="mx-auto max-w-3xl">
          <input v-model="titleForm.title" @blur="saveTitle" class="w-full border-none p-0 text-5xl font-semibold tracking-[-0.04em] outline-none placeholder:text-black/25" placeholder="Untitled" />
          <div class="mt-10 space-y-3">
            <div v-for="block in orderedBlocks" :key="block.id" class="group flex items-start gap-3">
              <textarea
                :value="block.content?.text || ''"
                rows="1"
                class="min-h-8 w-full resize-none border-none bg-transparent p-0 text-base leading-7 text-black/80 outline-none placeholder:text-black/25"
                placeholder="Type '/' for commands (coming soon)"
                @change="updateBlock(block, ($event.target as HTMLTextAreaElement).value)"
              />
              <button class="pt-1 text-xs text-black/0 group-hover:text-black/35" @click="deleteBlock(block.id)">Delete</button>
            </div>
            <button class="mt-4 text-sm text-black/45 hover:text-black" @click="addBlock">+ Add block</button>
          </div>
        </div>
      </main>
    </div>
  </div>
</template>
