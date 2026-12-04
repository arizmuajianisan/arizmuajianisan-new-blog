<script setup lang="ts">
const route = useRoute()
const { contact } = useAppConfig()
const colorMode = useColorMode()

const navLinks = [
  { label: 'Work', to: '/' },
  { label: 'Posts', to: '/posts' },
  { label: 'Showcase', to: '/showcase' },
  { label: 'About', to: '/about' }
]

const isActive = (to: string) =>
  to === '/' ? route.path === '/' : route.path.startsWith(to) || (to === '/posts' && route.path.startsWith('/blog'))

const menuOpen = ref(false)
watch(() => route.fullPath, () => {
  menuOpen.value = false
})

const isDark = computed(() => colorMode.value === 'dark')
function toggleMode() {
  colorMode.preference = isDark.value ? 'light' : 'dark'
}

const year = new Date().getFullYear()
</script>

<template>
  <div class="flex min-h-dvh flex-col">
    <a
      href="#main"
      class="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 btn-tape"
    >Skip to content</a>

    <header class="sticky top-0 z-40 bg-(--floor)">
      <UContainer class="flex h-16 items-center justify-between gap-6">
        <NuxtLink
          to="/"
          class="display text-[1.625rem] uppercase text-(--ink)"
          aria-label="Ariz Muajianisan, home"
        >
          Ariz Muajianisan
        </NuxtLink>

        <nav
          class="hidden items-stretch gap-1 self-stretch md:flex"
          aria-label="Main"
        >
          <NuxtLink
            v-for="link in navLinks"
            :key="link.to"
            :to="link.to"
            class="marking flex items-center border-b-4 px-3 pt-1 transition-colors"
            :class="isActive(link.to) ? 'border-(--tape) text-(--ink)' : 'border-transparent text-(--ink-2) hover:text-(--ink)'"
            :aria-current="isActive(link.to) ? 'page' : undefined"
          >
            {{ link.label }}
          </NuxtLink>
        </nav>

        <div class="flex items-center gap-2">
          <ClientOnly>
            <button
              type="button"
              class="flex size-10 items-center justify-center border-2 border-(--line) text-(--ink) transition-colors hover:border-(--line-strong)"
              :aria-label="isDark ? 'Switch to light mode' : 'Switch to dark mode'"
              @click="toggleMode"
            >
              <UIcon
                :name="isDark ? 'i-lucide-sun' : 'i-lucide-moon'"
                class="size-4.5"
              />
            </button>
            <template #fallback>
              <span class="size-10" />
            </template>
          </ClientOnly>

          <button
            type="button"
            class="flex size-10 items-center justify-center border-2 border-(--line) text-(--ink) md:hidden"
            :aria-expanded="menuOpen"
            aria-controls="mobile-nav"
            :aria-label="menuOpen ? 'Close menu' : 'Open menu'"
            @click="menuOpen = !menuOpen"
          >
            <UIcon
              :name="menuOpen ? 'i-lucide-x' : 'i-lucide-menu'"
              class="size-5"
            />
          </button>
        </div>
      </UContainer>

      <nav
        v-show="menuOpen"
        id="mobile-nav"
        class="border-t-2 border-(--line) md:hidden"
        aria-label="Main"
      >
        <UContainer class="flex flex-col py-2">
          <NuxtLink
            v-for="link in navLinks"
            :key="link.to"
            :to="link.to"
            class="display flex items-center justify-between border-b-2 border-(--line) py-3 text-3xl uppercase last:border-b-0"
            :aria-current="isActive(link.to) ? 'page' : undefined"
          >
            {{ link.label }}
            <span
              v-if="isActive(link.to)"
              class="lamp"
              data-state="run"
              aria-hidden="true"
            />
          </NuxtLink>
        </UContainer>
      </nav>

      <div
        class="tape-band"
        aria-hidden="true"
      />
    </header>

    <main
      id="main"
      class="flex-1"
    >
      <slot />
    </main>

    <footer class="mt-24">
      <div
        class="tape-band"
        aria-hidden="true"
      />
      <UContainer class="flex flex-col gap-6 py-10 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p class="display text-3xl uppercase">
            Ariz Muajianisan
          </p>
          <p class="mt-2 text-sm text-(--ink-2)">
            © {{ year }} · Writing under CC BY-NC-ND 4.0 · Built with Nuxt, served from Cloudflare Workers.
          </p>
        </div>
        <ul class="flex flex-wrap gap-x-6 gap-y-2">
          <li>
            <a
              :href="contact.github"
              target="_blank"
              rel="noopener"
              class="marking link-ink"
            >GitHub</a>
          </li>
          <li v-if="contact.linkedin">
            <a
              :href="contact.linkedin"
              target="_blank"
              rel="noopener"
              class="marking link-ink"
            >LinkedIn</a>
          </li>
          <li>
            <a
              href="/rss.xml"
              class="marking link-ink"
            >RSS</a>
          </li>
        </ul>
      </UContainer>
    </footer>
  </div>
</template>
