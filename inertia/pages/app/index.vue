<script setup lang="ts">
import { Head, Link, router, useForm } from '@inertiajs/vue3'

defineProps<{
  pages: Array<{ id: number; title: string; icon?: string | null; isFavorite?: boolean; updatedAt?: string | null }>
}>()

const form = useForm({ title: 'Untitled', icon: '' })

function createPage() {
  if (form.processing) return
  form.post('/app/pages', {
    preserveScroll: true,
    onSuccess: () => form.reset('title', 'icon'),
  })
}
</script>

<template>
  <Head title="Workspace" />
  <div class="min-h-screen bg-[#fbfbfa] text-[#37352f]">
    <div class="mx-auto flex min-h-screen max-w-[1400px]">
      <!-- Sidebar -->
      <aside class="hidden w-[280px] shrink-0 flex-col border-r border-black/[0.06] bg-[#f7f7f5] px-3 py-3 md:flex">
        <div class="flex items-center justify-between px-2 pb-2">
          <span class="text-[12px] font-semibold tracking-tight text-[#37352f]">Workspace</span>
          <button
            class="rounded-md px-2 py-1 text-[12px] text-black/55 hover:bg-black/[0.04] hover:text-black"
            @click="createPage"
          >
            New
          </button>
        </div>
        <nav class="flex-1 space-y-0.5 overflow-y-auto">
          <Link
            v-for="page in pages"
            :key="page.id"
            :href="`/app/pages/${page.id}`"
            class="flex items-center gap-2 rounded-md px-2 py-1.5 text-[14px] text-[#37352f] hover:bg-black/[0.04]"
          >
            <span class="w-5 text-center">{{ page.icon || '📄' }}</span>
            <span class="truncate">{{ page.title }}</span>
            <span v-if="page.isFavorite" class="ml-auto text-[12px] text-amber-600">★</span>
          </Link>
          <p v-if="!pages.length" class="px-2 py-4 text-[13px] text-black/40">No pages yet. Create your first one.</p>
        </nav>
        <div class="mt-3 border-t border-black/[0.06] pt-2">
          <button class="w-full rounded-md px-2 py-1.5 text-left text-[13px] text-black/55 hover:bg-black/[0.04]" @click="router.post('/logout')">
            Log out
          </button>
        </div>
      </aside>

      <!-- Main -->
      <main class="flex-1 px-6 py-10 md:px-14 md:py-16">
        <div class="mx-auto max-w-3xl">
          <p class="text-[12px] font-medium uppercase tracking-[0.08em] text-black/40">Getting started</p>
          <h1 class="mt-3 text-[40px] font-bold leading-[1.15] tracking-tight text-[#37352f]">Your workspace</h1>
          <p class="mt-4 max-w-xl text-[16px] leading-7 text-black/55">
            Create pages, write blocks, and build your docs. This is an early build—editor basics work, more features coming.
          </p>
          <div class="mt-8 flex flex-wrap items-center gap-3">
            <input
              v-model="form.title"
              type="text"
              placeholder="Page title"
              class="h-10 w-64 rounded-md border border-black/10 bg-white px-3 text-[14px] outline-none focus:border-black/20 focus:ring-2 focus:ring-black/5"
              @keydown.enter.prevent="createPage"
            />
            <input
              v-model="form.icon"
              type="text"
              maxlength="4"
              placeholder="Icon (e.g. 📝)"
              class="h-10 w-28 rounded-md border border-black/10 bg-white px-3 text-[14px] outline-none focus:border-black/20"
            />
            <button
              class="h-10 rounded-md bg-[#37352f] px-4 text-[14px] font-medium text-white hover:bg-[#2f2e2b] disabled:opacity-50"
              :disabled="form.processing"
              @click="createPage"
            >
              Create page
            </button>
          </div>
        </div>
      </main>
    </div>
  </div>
</template>
