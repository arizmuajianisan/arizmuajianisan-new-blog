<script setup lang="ts" generic="T extends { title: string, description?: string }">
/**
 * Shared layout for long-form detail pages (blog posts, showcase projects).
 * Owns the reading measure, back link, header and prose styling so every
 * detail page stays consistent. Edit widths/typography here.
 *
 * The content item is passed back to every slot as a non-null `item`, so
 * pages keep full typing inside slots (v-if narrowing doesn't reach them).
 */
defineProps<{
  item: T
  backTo: string
  backLabel: string
}>()

defineSlots<{
  default: (props: { item: T }) => unknown
  meta?: (props: { item: T }) => unknown
  after?: (props: { item: T }) => unknown
}>()
</script>

<template>
  <UContainer class="pt-10 sm:pt-14">
    <div class="mx-auto max-w-3xl">
      <NuxtLink
        :to="backTo"
        class="marking inline-flex items-center gap-2 text-(--ink-2) hover:text-(--ink)"
      >
        <UIcon
          name="i-lucide-arrow-left"
          class="size-4"
          aria-hidden="true"
        />
        {{ backLabel }}
      </NuxtLink>

      <article class="mt-8">
        <header class="flex flex-col gap-5 border-b-2 border-(--line-strong) pb-8">
          <h1 class="display text-[clamp(2.5rem,6.5vw,4.25rem)]">
            {{ item.title }}
          </h1>

          <p
            v-if="item.description"
            class="max-w-[62ch] text-xl leading-relaxed text-(--ink-2)"
          >
            {{ item.description }}
          </p>

          <slot
            name="meta"
            :item="item"
          />
        </header>

        <div class="prose dark:prose-invert mt-10 max-w-[70ch] text-[1.0625rem] sm:text-lg">
          <slot :item="item" />
        </div>
      </article>

      <slot
        name="after"
        :item="item"
      />
    </div>
  </UContainer>
</template>
