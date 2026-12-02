<script setup lang="ts">
import { Head, Link, useForm, router } from '@inertiajs/vue3'

defineProps<{ pages: Array<{ id: number; title: string; icon?: string | null; updatedAt?: string | null }> }>()

const form = useForm({ title: 'Untitled' })

function createPage() {
  form.post('/app/pages')
}
</script>

<template>
  <Head title="Workspace" />
  <div class="min-h-screen bg-white text-black">
    <div class="grid min-h-screen md:grid-cols-[260px_1fr]">
      <aside class="border-r border-black/10 px-4 py-5">
        <div class="flex items-center justify-between">
          <p class="text-[11px] font-medium tracking-[0.18em] text-black/45 uppercase">Workspace</p>
          <button class="text-sm text-black/64 hover:text-black" @click="createPage">New page</button>
        </div>
        <nav class="mt-6 space-y-1">
          <Link v-for="page in pages" :key="page.id" :href="`/app/pages/${page.id}`" class="block rounded px-2 py-1.5 text-sm text-black/72 hover:bg-black/5 hover:text-black">
            <span class="mr-2">{{ page.icon || '•' }}</span>{{ page.title }}
          </Link>
          <p v-if="!pages.length" class="px-2 py-1.5 text-sm text-black/40">No pages yet.</p>
        </nav>
        <button class="mt-8 text-sm text-black/56 hover:text-black" @click="router.post('/logout')">Sign out</button>
      </aside>
      <main class="px-8 py-12 md:px-16">
        <p class="text-[11px] font-medium tracking-[0.18em] text-black/45 uppercase">Getting started</p>
        <h1 class="mt-4 text-5xl font-semibold tracking-[-0.04em]">Your workspace</h1>
        <p class="mt-5 max-w-2xl text-base leading-7 text-black/64">Create a page to start writing. This foundation supports auth, pages, and block records; editor UX and databases are next.</p>
        <button class="mt-8 bg-black px-4 py-2.5 text-sm font-medium text-white" @click="createPage">Create first page</button>
      </main>
    </div>
  </div>
</template>
