<script setup lang="ts">
import { Head, Link } from '@inertiajs/vue3'
</script>

<template>
  <Head title="Notion Clone" />
  <main class="min-h-screen bg-[#fbfbfa] text-[#37352f]">
    <header class="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
      <div class="flex items-center gap-2">
        <div class="flex h-7 w-7 items-center justify-center rounded bg-[#37352f] text-[13px] font-bold text-white">N</div>
        <span class="text-[15px] font-semibold tracking-tight">Notion Clone</span>
      </div>
      <div class="flex items-center gap-3">
        <Link href="/login" class="rounded-md px-3 py-1.5 text-[14px] text-black/65 hover:bg-black/[0.04] hover:text-black">Log in</Link>
        <Link href="/register" class="rounded-md bg-[#37352f] px-3.5 py-1.5 text-[14px] font-medium text-white hover:bg-[#2f2e2b]">Get started</Link>
      </div>
    </header>

    <div class="mx-auto max-w-6xl px-6 pb-20 pt-16 md:pt-24">
      <div class="max-w-3xl">
        <p class="text-[12px] font-medium uppercase tracking-[0.1em] text-black/40">Workspace</p>
        <h1 class="mt-4 text-[48px] font-bold leading-[1.1] tracking-tight text-[#37352f] md:text-[68px]">
          Write. Plan. Organize.
        </h1>
        <p class="mt-6 max-w-2xl text-[18px] leading-8 text-black/55">
          A calm workspace for pages and blocks. Built with AdonisJS, Inertia, Vue 3, and Tailwind.
        </p>
        <div class="mt-8 flex items-center gap-3">
          <Link href="/register" class="rounded-md bg-[#37352f] px-5 py-2.5 text-[14px] font-medium text-white hover:bg-[#2f2e2b]">Create workspace</Link>
          <Link href="/login" class="rounded-md border border-black/10 px-5 py-2.5 text-[14px] text-[#37352f] hover:bg-black/[0.03]">Sign in</Link>
        </div>
      </div>

      <div class="mt-20 grid gap-4 md:grid-cols-3">
        <div class="rounded-xl border border-black/[0.07] bg-white p-5">
          <div class="text-[20px]">📄</div>
          <h3 class="mt-3 text-[15px] font-semibold">Pages</h3>
          <p class="mt-1.5 text-[14px] leading-6 text-black/50">Create and organize pages in your workspace sidebar.</p>
        </div>
        <div class="rounded-xl border border-black/[0.07] bg-white p-5">
          <div class="text-[20px]">✍️</div>
          <h3 class="mt-3 text-[15px] font-semibold">Blocks</h3>
          <p class="mt-1.5 text-[14px] leading-6 text-black/50">Write with text, headings, lists, todos, quotes, and callouts.</p>
        </div>
        <div class="rounded-xl border border-black/[0.07] bg-white p-5">
          <div class="text-[20px]">⚡</div>
          <h3 class="mt-3 text-[15px] font-semibold">Fast</h3>
          <p class="mt-1.5 text-[14px] leading-6 text-black/50">Keyboard-first editing with slash commands and autosave.</p>
        </div>
      </div>
    </div>
  </main>
</template>
