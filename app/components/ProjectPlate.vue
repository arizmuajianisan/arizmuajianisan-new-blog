<script setup lang="ts">
import type { ShowcaseProject } from '~/composables/useShowcase'

const props = defineProps<{
  project: ShowcaseProject
}>()

const station = computed(() => stationById(props.project.station))
</script>

<template>
  <article class="group relative grid border-2 border-(--line-strong) bg-(--plate) md:grid-cols-12">
    <div
      v-if="project.image"
      class="flex items-center justify-center border-b-2 border-(--line-strong) bg-(--plate-2) p-6 sm:p-10 md:col-span-7 md:border-r-2 md:border-b-0"
    >
      <!-- Screenshots are phone captures: show them whole, at phone scale. -->
      <img
        :src="project.image"
        :alt="`${project.title} screenshot`"
        class="max-h-[26rem] w-auto border-2 border-(--line-strong) object-contain"
        loading="lazy"
      >
    </div>

    <div
      class="flex flex-col p-6 sm:p-8"
      :class="project.image ? 'md:col-span-5' : 'md:col-span-12'"
    >
      <p
        v-if="station || project.year"
        class="flex items-baseline gap-x-3 text-(--ink-2)"
      >
        <span
          v-if="station"
          class="flex items-baseline gap-2"
        >
          <span class="stencil text-lg">ST-{{ station.code }}</span>
          <span class="marking text-[0.8125rem]">{{ station.name }}</span>
        </span>
        <span
          v-if="project.year"
          class="data"
        >{{ project.year }}</span>
      </p>
      <h3 class="display mt-3 text-[2.5rem] uppercase">
        <NuxtLink
          :to="projectPath(project)"
          class="decoration-(--tape) decoration-4 underline-offset-4 after:absolute after:inset-0 group-hover:underline"
        >
          {{ project.title }}
        </NuxtLink>
      </h3>
      <p class="mt-3 leading-relaxed text-(--ink-2)">
        {{ project.description }}
      </p>

      <ul
        v-if="project.tech?.length"
        class="mt-6 flex flex-wrap gap-2"
        aria-label="Built with"
      >
        <li
          v-for="tech in project.tech"
          :key="tech"
          class="data border-2 border-(--line) px-2 py-1 text-(--ink)"
        >
          {{ tech }}
        </li>
      </ul>

      <div class="relative z-10 mt-8 flex flex-wrap gap-x-5 gap-y-2">
        <NuxtLink
          :to="projectPath(project)"
          class="marking link-ink"
        >
          Read the write-up
        </NuxtLink>
        <a
          v-if="project.url"
          :href="project.url"
          target="_blank"
          rel="noopener"
          class="marking link-ink"
        >Live app</a>
        <a
          v-if="project.repo"
          :href="project.repo"
          target="_blank"
          rel="noopener"
          class="marking link-ink"
        >Source</a>
      </div>
    </div>
  </article>
</template>
