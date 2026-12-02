<script setup lang="ts">
import { Head, Link, useForm } from '@inertiajs/vue3'

const form = useForm({
  fullName: '',
  email: '',
  password: '',
})
</script>

<template>
  <Head title="Register" />
  <main class="min-h-screen bg-white px-6 py-16 text-black">
    <div class="mx-auto max-w-md border border-black/10 p-8">
      <p class="text-[11px] font-medium tracking-[0.18em] text-black/45 uppercase">Notion clone</p>
      <h1 class="mt-3 text-3xl font-semibold tracking-[-0.03em]">Create account</h1>
      <form class="mt-8 space-y-4" @submit.prevent="form.post('/register')">
        <label class="block">
          <span class="mb-2 block text-sm text-black/64">Full name</span>
          <input v-model="form.fullName" class="w-full border border-black/12 px-3 py-2 outline-none focus:border-black/30" required />
        </label>
        <label class="block">
          <span class="mb-2 block text-sm text-black/64">Email</span>
          <input v-model="form.email" type="email" class="w-full border border-black/12 px-3 py-2 outline-none focus:border-black/30" required />
        </label>
        <label class="block">
          <span class="mb-2 block text-sm text-black/64">Password</span>
          <input v-model="form.password" type="password" class="w-full border border-black/12 px-3 py-2 outline-none focus:border-black/30" required minlength="8" />
        </label>
        <button :disabled="form.processing" class="w-full bg-black px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50">Create workspace</button>
      </form>
      <p class="mt-6 text-sm text-black/56">Already have an account? <Link href="/login" class="text-black underline underline-offset-4">Sign in</Link></p>
    </div>
  </main>
</template>
