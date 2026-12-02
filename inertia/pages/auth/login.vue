<script setup lang="ts">
import { Head, Link, useForm } from '@inertiajs/vue3'

defineProps<{ errors?: Record<string, string> }>()

const form = useForm({
  email: '',
  password: '',
})
</script>

<template>
  <Head title="Login" />
  <main class="min-h-screen bg-white px-6 py-16 text-black">
    <div class="mx-auto max-w-md border border-black/10 p-8">
      <p class="text-[11px] font-medium tracking-[0.18em] text-black/45 uppercase">Notion clone</p>
      <h1 class="mt-3 text-3xl font-semibold tracking-[-0.03em]">Sign in</h1>
      <form class="mt-8 space-y-4" @submit.prevent="form.post('/login')">
        <label class="block">
          <span class="mb-2 block text-sm text-black/64">Email</span>
          <input v-model="form.email" type="email" class="w-full border border-black/12 px-3 py-2 outline-none focus:border-black/30" required />
        </label>
        <label class="block">
          <span class="mb-2 block text-sm text-black/64">Password</span>
          <input v-model="form.password" type="password" class="w-full border border-black/12 px-3 py-2 outline-none focus:border-black/30" required />
        </label>
        <p v-if="errors?.email" class="text-sm text-black/70">{{ errors.email }}</p>
        <button :disabled="form.processing" class="w-full bg-black px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50">Continue</button>
      </form>
      <p class="mt-6 text-sm text-black/56">No account? <Link href="/register" class="text-black underline underline-offset-4">Create one</Link></p>
    </div>
  </main>
</template>
