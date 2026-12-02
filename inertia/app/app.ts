import '../css/app.css'
import { createApp, h } from 'vue'
import type { DefineComponent } from 'vue'
import { createInertiaApp } from '@inertiajs/vue3'
import { resolvePageComponent } from '@adonisjs/inertia/helpers'

// Enable Vue devtools in dev builds
if (import.meta.env.DEV) {
  const hook = (window as any).__VUE_DEVTOOLS_GLOBAL_HOOK__
  if (hook) {
    hook.enabled = true
  } else {
    ;(window as any).__VUE_DEVTOOLS_GLOBAL_HOOK__ = {
      enabled: true,
      events: new Map(),
      emit() {},
      on() {},
      once() {},
      off() {},
      apps: [],
    }
  }
}

const el = document.getElementById('app')!
const page = JSON.parse(el.dataset.page || '{}')

createInertiaApp({
  page,
  progress: { color: '#111' },
  resolve: (name) =>
    resolvePageComponent(`../pages/${name}.vue`, import.meta.glob<DefineComponent>('../pages/**/*.vue')),
  setup({ el: mountEl, App, props, plugin }) {
    const app = createApp({ render: () => h(App, props) })
    app.use(plugin)
    app.config.devtools = true
    app.config.performance = true
    app.mount(mountEl)
    return app
  },
})
