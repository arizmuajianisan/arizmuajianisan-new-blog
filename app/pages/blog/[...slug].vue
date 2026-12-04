<script setup lang="ts">
const route = useRoute()
const site = useSiteConfig()

// Content paths are stored without a trailing slash, but Cloudflare's canonical
// URL for a post carries one (the no-slash URL 301/307-redirects to it). Strip
// any trailing slash so the query matches the same document on both the server
// and the client — otherwise a direct hit on the trailing-slash URL queries
// with the slash, finds nothing, and the page renders blank after hydration.
const contentPath = route.path.replace(/\/+$/, '') || '/'

const { data: post } = await useAsyncData(`post-${contentPath}`, () => {
  return queryCollection('blog')
    .path(contentPath)
    .first()
})

if (!post.value || (!import.meta.dev && post.value.draft)) {
  throw createError({ statusCode: 404, statusMessage: 'Post not found', fatal: true })
}

// Build prev/next from the draft-filtered, date-ordered post list (newest first)
// so navigation never links to drafts and follows publication order.
const { data: posts } = await useBlogPosts()
const currentIndex = computed(() =>
  (posts.value ?? []).findIndex(p => p.path === post.value?.path)
)
const newerPost = computed(() => {
  const i = currentIndex.value
  return i > 0 ? posts.value![i - 1] : null
})
const olderPost = computed(() => {
  const list = posts.value ?? []
  const i = currentIndex.value
  return i >= 0 && i < list.length - 1 ? list[i + 1] : null
})

const ogImage = computed(() => post.value?.ogImage || '/arizmuajianisan-og.jpg')
const canonicalUrl = computed(() => `${site.url}${postPath(post.value!)}`)

useSeoMeta({
  title: () => post.value?.title,
  description: () => post.value?.description,
  ogTitle: () => post.value?.title,
  ogDescription: () => post.value?.description,
  ogImage: () => ogImage.value,
  ogType: 'article',
  articlePublishedTime: () => post.value?.pubDatetime
    ? new Date(post.value.pubDatetime).toISOString()
    : undefined,
  articleTag: () => post.value?.tags
})

useHead({
  link: [{ rel: 'canonical', href: canonicalUrl }]
})

if (post.value) {
  useSchemaOrg([
    defineArticle({
      headline: post.value.title,
      description: post.value.description,
      image: ogImage.value,
      datePublished: new Date(post.value.pubDatetime).toISOString(),
      author: { name: post.value.author }
    })
  ])
}
</script>

<template>
  <ArticleShell
    v-if="post"
    :item="post"
    back-to="/posts"
    back-label="All posts"
  >
    <template #meta="{ item }">
      <PostMeta
        :date="item.pubDatetime"
        :tags="item.tags"
        :reading-minutes="readingMinutesOf(item)"
      />

      <div
        v-if="item.tags?.length"
        class="flex flex-wrap gap-2"
      >
        <TagBadge
          v-for="tag in item.tags"
          :key="tag"
          :tag="tag"
        />
      </div>
    </template>

    <template #default="{ item }">
      <ContentRenderer :value="item" />
    </template>

    <template #after>
      <nav
        v-if="newerPost || olderPost"
        class="lanes mt-16 sm:grid-cols-2"
        aria-label="More posts"
      >
        <NuxtLink
          v-if="olderPost"
          :to="postPath(olderPost)"
          class="group flex flex-col gap-3 p-6 transition-colors hover:bg-(--plate)"
        >
          <span class="marking flex items-center gap-2 text-[0.8125rem] text-(--ink-2)">
            <UIcon
              name="i-lucide-arrow-left"
              class="size-4"
              aria-hidden="true"
            />
            Older
          </span>
          <span class="display text-2xl leading-tight group-hover:underline decoration-(--tape) decoration-4 underline-offset-4">{{ olderPost.title }}</span>
        </NuxtLink>
        <span
          v-else
          aria-hidden="true"
        />
        <NuxtLink
          v-if="newerPost"
          :to="postPath(newerPost)"
          class="group flex flex-col items-end gap-3 p-6 text-right transition-colors hover:bg-(--plate)"
        >
          <span class="marking flex items-center gap-2 text-[0.8125rem] text-(--ink-2)">
            Newer
            <UIcon
              name="i-lucide-arrow-right"
              class="size-4"
              aria-hidden="true"
            />
          </span>
          <span class="display text-2xl leading-tight group-hover:underline decoration-(--tape) decoration-4 underline-offset-4">{{ newerPost.title }}</span>
        </NuxtLink>
        <span
          v-else
          aria-hidden="true"
        />
      </nav>
    </template>
  </ArticleShell>
</template>
