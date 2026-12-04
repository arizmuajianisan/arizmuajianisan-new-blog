<script setup lang="ts">
const route = useRoute()
const router = useRouter()
const { data: posts } = await useBlogPosts()

// Text query is local UI state; station and tag live in the URL
// (?station=network, ?tag=docker) so filters are deep-linkable.
const search = ref('')
const activeStation = computed(() => stationById(route.query.station ? String(route.query.station) : null) ?? null)
const activeTag = computed(() => (route.query.tag ? String(route.query.tag) : null))

const counts = computed(() => {
  const map = new Map<string, number>()
  for (const post of posts.value ?? []) {
    const id = stationFor(post.tags).id
    map.set(id, (map.get(id) ?? 0) + 1)
  }
  return map
})

const filtered = computed(() => {
  let list = posts.value ?? []

  if (activeStation.value) {
    list = list.filter(post => stationFor(post.tags).id === activeStation.value!.id)
  }

  if (activeTag.value) {
    list = list.filter(post => (post.tags ?? []).some(tag => tagSlug(tag) === activeTag.value))
  }

  const q = search.value.trim().toLowerCase()
  if (q) {
    list = list.filter(post =>
      post.title.toLowerCase().includes(q)
      || post.description.toLowerCase().includes(q)
      || (post.tags ?? []).some(tag => tag.includes(q))
    )
  }

  return list
})

const latestPath = computed(() => posts.value?.[0]?.path)
const liveStationId = computed(() => (posts.value?.[0] ? stationFor(posts.value[0].tags).id : null))

// Lamps keep the andon meaning: red for the latest post's station, green
// while a station has posts, off at zero. Selection is shown by tape fill.
function lampState(id: string) {
  if (id === liveStationId.value) return 'live'
  return (counts.value.get(id) ?? 0) > 0 ? 'run' : undefined
}
const hasFilters = computed(() => !!activeStation.value || !!activeTag.value || !!search.value.trim())

function stationLink(id: string | null) {
  return { path: '/posts', query: id ? { station: id } : {} }
}

function clearFilters() {
  search.value = ''
  router.replace({ query: {} })
}

useSeoMeta({
  title: 'Posts',
  description: 'Every post, sorted by station: software, infrastructure, network, systems, hardware and IoT, and leadership.'
})
</script>

<template>
  <UContainer class="pt-14 sm:pt-20">
    <h1 class="display text-[clamp(3.5rem,10vw,6rem)] uppercase">
      Posts
    </h1>
    <p class="mt-4 max-w-[58ch] text-lg leading-relaxed text-(--ink-2)">
      Guides and notes from running real systems. Pick a station, or search for the problem you have.
    </p>

    <!-- Station filter: the same six stations as the floor -->
    <nav
      class="lanes mt-10 grid-cols-2 sm:grid-cols-4 lg:grid-cols-7"
      aria-label="Filter by station"
    >
      <NuxtLink
        :to="stationLink(null)"
        class="flex flex-col justify-between gap-3 p-4 transition-colors hover:bg-(--plate)"
        :class="!activeStation && 'bg-(--tape)! text-(--tape-ink)'"
        :aria-current="!activeStation ? 'true' : undefined"
      >
        <span class="flex items-center justify-between">
          <span class="stencil text-2xl">ALL</span>
        </span>
        <span class="marking text-[0.8125rem]">Every station · {{ posts?.length ?? 0 }}</span>
      </NuxtLink>
      <NuxtLink
        v-for="station in stations"
        :key="station.id"
        :to="stationLink(station.id)"
        class="flex flex-col justify-between gap-3 p-4 transition-colors hover:bg-(--plate)"
        :class="activeStation?.id === station.id && 'bg-(--tape)! text-(--tape-ink)'"
        :aria-current="activeStation?.id === station.id ? 'true' : undefined"
      >
        <span class="flex items-center justify-between">
          <span class="stencil text-2xl">{{ station.code }}</span>
          <span
            class="lamp"
            :data-state="lampState(station.id)"
            aria-hidden="true"
          />
        </span>
        <span class="marking text-[0.8125rem]">{{ station.name }} · {{ counts.get(station.id) ?? 0 }}</span>
      </NuxtLink>
    </nav>

    <div class="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <label class="relative block w-full sm:max-w-md">
        <span class="sr-only">Search posts</span>
        <UIcon
          name="i-lucide-search"
          class="pointer-events-none absolute top-1/2 left-3.5 size-4.5 -translate-y-1/2 text-(--ink-2)"
          aria-hidden="true"
        />
        <input
          v-model="search"
          type="search"
          placeholder="Search titles, descriptions, tags"
          autocomplete="off"
          class="h-12 w-full border-2 border-(--line-strong) bg-(--plate) pr-4 pl-10 text-(--ink) placeholder:text-(--ink-3) focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-(--focus)"
        >
      </label>

      <div class="flex flex-wrap items-center gap-3">
        <span
          v-if="activeTag"
          class="data flex items-center gap-2 border-2 border-(--line-strong) py-1 pr-1 pl-2.5"
        >
          #{{ activeTag }}
          <NuxtLink
            :to="{ path: '/posts', query: activeStation ? { station: activeStation.id } : {} }"
            class="flex size-6 items-center justify-center hover:bg-(--plate-2)"
            aria-label="Remove tag filter"
          >
            <UIcon
              name="i-lucide-x"
              class="size-3.5"
            />
          </NuxtLink>
        </span>
        <p
          class="data text-(--ink-2)"
          aria-live="polite"
        >
          {{ filtered.length }} {{ filtered.length === 1 ? 'post' : 'posts' }}
        </p>
      </div>
    </div>

    <div
      v-if="filtered.length"
      class="parts mt-6"
    >
      <PostRow
        v-for="post in filtered"
        :key="post.path"
        :post="post"
        :live="post.path === latestPath"
        show-description
      />
    </div>

    <div
      v-else
      class="mt-6 flex flex-col items-start gap-4 border-2 border-dashed border-(--line-strong) p-8"
    >
      <p class="display text-3xl uppercase">
        Nothing on this line
      </p>
      <p class="text-(--ink-2)">
        {{ activeStation && !search && !activeTag ? `No posts from ${activeStation.name} yet. The work is on the About page.` : 'No post matches those filters.' }}
      </p>
      <button
        v-if="hasFilters"
        type="button"
        class="btn-line"
        @click="clearFilters"
      >
        Clear filters
      </button>
    </div>
  </UContainer>
</template>
