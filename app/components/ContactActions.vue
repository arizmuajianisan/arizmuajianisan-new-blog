<script setup lang="ts">
/**
 * Contact routes from app.config.ts. Email leads when set; LinkedIn follows.
 * With neither filled in, GitHub stands in so the action never dead-ends.
 */
const { contact } = useAppConfig()

// Accept the address with or without a leading "mailto:".
const email = computed(() => (contact.email ?? '').replace(/^mailto:/i, '').trim())

const primary = computed(() => {
  if (email.value) return { label: 'Email me', href: `mailto:${email.value}`, icon: 'i-lucide-mail', external: false }
  if (contact.linkedin) return { label: 'LinkedIn', href: contact.linkedin, icon: 'i-simple-icons-linkedin', external: true }
  return { label: 'GitHub', href: contact.github, icon: 'i-simple-icons-github', external: true }
})

const secondary = computed(() => {
  const list: { label: string, href: string, icon: string }[] = []
  if (email.value && contact.linkedin) list.push({ label: 'LinkedIn', href: contact.linkedin, icon: 'i-simple-icons-linkedin' })
  if (email.value || contact.linkedin) list.push({ label: 'GitHub', href: contact.github, icon: 'i-simple-icons-github' })
  return list
})
</script>

<template>
  <div class="flex flex-wrap items-center gap-3">
    <a
      :href="primary.href"
      :target="primary.external ? '_blank' : undefined"
      :rel="primary.external ? 'noopener' : undefined"
      class="btn-tape"
    >
      <UIcon
        :name="primary.icon"
        class="size-5"
        aria-hidden="true"
      />
      {{ primary.label }}
    </a>
    <a
      v-for="item in secondary"
      :key="item.label"
      :href="item.href"
      target="_blank"
      rel="noopener"
      class="btn-line"
    >
      <UIcon
        :name="item.icon"
        class="size-4.5"
        aria-hidden="true"
      />
      {{ item.label }}
    </a>
    <slot />
  </div>
</template>
