<script setup lang="ts">
const { data: posts } = await useBlogPosts()
const { data: projects } = await useShowcaseProjects()

const latest = computed(() => posts.value?.[0] ?? null)
// The 8 newest posts, plus the newest part of every running station, so
// pointing at any station always lights at least one row.
const recent = computed(() => {
  const list = posts.value ?? []
  const picked = new Set(list.slice(0, 8))
  for (const station of stations) {
    const newest = list.find(p => stationFor(p.tags).id === station.id)
    if (newest) picked.add(newest)
  }
  return list.filter(p => picked.has(p))
})

const floor = computed(() => {
  const list = posts.value ?? []
  const liveId = latest.value ? stationFor(latest.value.tags).id : null
  return stations.map((station) => {
    const count = list.filter(p => stationFor(p.tags).id === station.id).length
    const state = station.id === liveId ? 'live' : count > 0 ? 'run' : undefined
    return { ...station, count, state }
  })
})

// Signature: pointing at a station lights its parts in the list below.
const hovered = ref<string | null>(null)

useSeoMeta({
  description: 'Ariz Muajianisan: lead tech at a Japanese manufacturer who still writes the code. Software, infrastructure, network, systems, hardware and IoT.'
})
</script>

<template>
  <div>
    <!-- Header zone -->
    <UContainer class="pt-8 pb-10 sm:pt-12 sm:pb-10">
      <h1 class="display text-[clamp(3.5rem,11vw,6rem)] uppercase">
        Ariz <br class="sm:hidden">Muajianisan
      </h1>

      <div class="mt-6">
        <div>
          <p class="max-w-[42ch] text-2xl font-semibold leading-snug text-(--ink) sm:text-[1.75rem]">
            IT Manager & Tech Lead. System design & architecture.
          </p>
          <p class="mt-4 hidden max-w-[60ch] text-lg leading-relaxed text-(--ink-2) sm:block">
            Notes on my work, ideas, engineering thinking, and hands-on experiments.
          </p>
          <div
            id="hero-actions"
            class="mt-8"
          >
            <ContactActions>
              <NuxtLink
                to="/posts"
                class="btn-line"
              >
                Read the posts
                <UIcon
                  name="i-lucide-arrow-right"
                  class="arrow size-4.5"
                  aria-hidden="true"
                />
              </NuxtLink>
            </ContactActions>
          </div>
        </div>
      </div>
    </UContainer>

    <!-- The floor plan -->
    <section aria-labelledby="floor-heading">
      <UContainer>
        <div class="flex flex-wrap items-end justify-between gap-4">
          <h2
            id="floor-heading"
            class="display text-5xl uppercase"
          >
            The floor
          </h2>
          <p class="hidden max-w-[52ch] text-(--ink-2) sm:block">
            Six stations, one line. A green lamp means the station has published work; red marks where the latest post came from.
          </p>
        </div>

        <ul
          id="floor"
          class="lanes power-on mt-6 grid-cols-2 lg:grid-cols-3 xl:grid-cols-6"
        >
          <li
            v-for="(station, i) in floor"
            :key="station.id"
            :class="['station group/station relative flex flex-col p-4 transition-colors sm:p-5', hovered === station.id && 'is-hot']"
            :style="{ '--i': i }"
            @mouseenter="hovered = station.id"
            @mouseleave="hovered = null"
            @focusin="hovered = station.id"
            @focusout="hovered = null"
          >
            <div class="flex items-start justify-between gap-4">
              <span
                class="stencil text-[2.25rem] text-(--ink) sm:text-[2.75rem]"
                aria-hidden="true"
              >{{ station.code }}</span>
              <span class="marking mt-1.5 flex items-center gap-2 text-[0.75rem] text-(--ink-2)">
                <span class="sr-only sm:not-sr-only">{{ station.state === 'live' ? 'Latest' : station.state === 'run' ? 'Running' : 'Idle' }}</span>
                <span
                  class="lamp"
                  :data-state="station.state"
                  aria-hidden="true"
                />
              </span>
            </div>

            <h3 class="display mt-2 text-[1.125rem] uppercase sm:text-[1.625rem] xl:text-[1.4375rem]">
              <span class="sr-only">Station {{ station.code }}: </span>{{ station.name }}
            </h3>
            <p class="mt-2 hidden flex-1 text-[0.9375rem] leading-relaxed text-(--ink-2) sm:block">
              {{ station.work }}
            </p>

            <div class="station-foot mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 pt-3.5 sm:mt-4">
              <NuxtLink
                v-if="station.count"
                :to="`/posts?station=${station.id}`"
                class="marking link-ink"
              >
                {{ station.count }} {{ station.count === 1 ? 'post' : 'posts' }}
              </NuxtLink>
              <NuxtLink
                v-if="station.story"
                :to="station.story"
                class="marking link-ink"
              >
                The story
              </NuxtLink>
            </div>
          </li>
        </ul>
      </UContainer>
    </section>

    <!-- Parts list -->
    <section
      class="mt-24"
      aria-labelledby="recent-heading"
    >
      <UContainer>
        <div class="flex flex-wrap items-end justify-between gap-4">
          <h2
            id="recent-heading"
            class="display text-5xl uppercase sm:text-6xl"
          >
            Off the line
          </h2>
          <NuxtLink
            to="/posts"
            class="marking link-ink"
          >
            All {{ posts?.length ?? 0 }} posts
          </NuxtLink>
        </div>

        <div class="parts mt-8">
          <PostRow
            v-for="(post, i) in recent"
            :key="post.path"
            :post="post"
            :live="i === 0"
            :lit="!!hovered && stationFor(post.tags).id === hovered"
            :dim="!!hovered && stationFor(post.tags).id !== hovered"
          />
        </div>
      </UContainer>
    </section>

    <!-- Shipped projects -->
    <section
      v-if="projects?.length"
      class="mt-24"
      aria-labelledby="shipped-heading"
    >
      <UContainer>
        <div class="flex flex-wrap items-end justify-between gap-4">
          <h2
            id="shipped-heading"
            class="display text-5xl uppercase sm:text-6xl"
          >
            Shipped
          </h2>
          <NuxtLink
            to="/showcase"
            class="marking link-ink"
          >
            The showcase
          </NuxtLink>
        </div>

        <div class="mt-8 flex flex-col gap-8">
          <ProjectPlate
            v-for="project in projects.slice(0, 3)"
            :key="project.path"
            :project="project"
          />
        </div>
      </UContainer>
    </section>

    <!-- Close -->
    <section
      class="mt-24"
      aria-labelledby="contact-heading"
    >
      <UContainer>
        <div class="border-2 border-(--line-strong) bg-(--plate) p-8 sm:p-12">
          <h2
            id="contact-heading"
            class="display max-w-[16ch] text-5xl uppercase sm:text-6xl"
          >
            Need the whole stack in one person?
          </h2>
          <p class="mt-5 max-w-[56ch] text-lg leading-relaxed text-(--ink-2)">
            For roles, collaborations, or a question about something I wrote. The About page has the longer story.
          </p>
          <div class="mt-8">
            <ContactActions>
              <NuxtLink
                to="/about"
                class="btn-line"
              >
                About me
                <UIcon
                  name="i-lucide-arrow-right"
                  class="arrow size-4.5"
                  aria-hidden="true"
                />
              </NuxtLink>
            </ContactActions>
          </div>
        </div>
      </UContainer>
    </section>
  </div>
</template>
