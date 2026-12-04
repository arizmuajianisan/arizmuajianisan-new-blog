<script setup lang="ts">
const { data: projects } = await useShowcaseProjects()

useSeoMeta({
  title: 'Showcase',
  description: 'Projects Ariz Muajianisan has built and shipped, with the story behind each one.'
})
</script>

<template>
  <UContainer class="pt-14 sm:pt-20">
    <h1 class="display text-[clamp(3.5rem,10vw,6rem)] uppercase">
      Showcase
    </h1>
    <p class="mt-4 max-w-[58ch] text-lg leading-relaxed text-(--ink-2)">
      Things I built and shipped, each with the problem that started it.
    </p>

    <div
      v-if="projects?.length"
      class="mt-10 flex flex-col gap-8"
    >
      <ProjectPlate
        v-for="project in projects"
        :key="project.path"
        :project="project"
      />
    </div>

    <p
      v-else
      class="mt-10 text-(--ink-2)"
    >
      No projects published yet.
    </p>
  </UContainer>
</template>
