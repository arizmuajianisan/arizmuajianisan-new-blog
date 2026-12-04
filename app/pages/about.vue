<script setup lang="ts">
useSeoMeta({
  title: 'About',
  description: 'Ariz Muajianisan is a lead tech at a Japanese manufacturer — IT manager for infrastructure and support, hardware development, and an IoT initiative — and he still writes the code.'
})

const work = [
  {
    id: 'lead-tech',
    stations: ['01', '06'],
    title: 'Lead Tech',
    paragraphs: [
      'This is the main role. At a Japanese manufacturing company I lead the technology and the digitalization. I have been at it for more than eleven years. The seat is management, and I still look into the code. I like researching what is new, and checking whether it is actually useful.',
      'After about two years of leading the development team, I could see a problem we had made ourselves. The apps were separate. People had to remember a URL for each one, and a login for each one. So I designed a superapp: sign in once, and the rest of the system is inside. What I was building was an ERP.',
      'I also set a golden rule for the developers. One tech stack, chosen and kept, so the next person can continue the work.'
    ]
  },
  {
    id: 'it-manager',
    stations: ['02', '04'],
    title: 'IT Manager, infrastructure and IT support',
    paragraphs: [
      'I manage the infrastructure and the IT support around it.',
      'Our engineers used to deploy by hand, straight onto the server. There was no CI/CD. A single change could break another application. I introduced Docker and Jenkins, limited access to the server, and developed one of the engineers into a DevOps role.',
      'For monitoring I introduced Zabbix, on the endpoints and the servers, so we hear about a problem before the floor has to report it.'
    ]
  },
  {
    id: 'hardware',
    stations: ['05'],
    title: 'Hardware development',
    paragraphs: [
      'I also lead the hardware development. The devices on the line are part of the same job as the software and the servers.'
    ]
  },
  {
    id: 'iot',
    stations: ['05'],
    title: 'The IoT initiative',
    paragraphs: [
      'The initiative I started is a controller for the jigs, built on an ESP32. It does the job of a PLC, cheaper, and with room to go further. The feature I care about most is the over-the-air update. Devices already in the plant, and devices already overseas, can take new firmware without a visit. The group company adopted it.'
    ]
  }
]

const stationName = (code: string) => stations.find(s => s.code === code)?.name ?? ''
</script>

<template>
  <div>
    <UContainer class="pt-14 sm:pt-20">
      <h1 class="display text-[clamp(3.25rem,9vw,6rem)] uppercase">
        <RollingGreeting />
      </h1>
      <div class="mt-8 max-w-[62ch] space-y-4 text-xl leading-relaxed text-(--ink-2)">
        <p>
          My name is Ariz.
          I lead the technology and the digitalization. More than eleven years of it. I am in a management seat, and I still write code, review it, and research what will make the work better.
        </p>
        <p>
          The job sits in four parts. Lead tech is the main one. Under that I am IT Manager for infrastructure and IT support, I lead the hardware development, and I started the IoT initiative on the line.
        </p>
      </div>
      <div class="mt-8">
        <ContactActions />
      </div>
    </UContainer>

    <section
      class="mt-20"
      aria-labelledby="work-heading"
    >
      <UContainer>
        <h2
          id="work-heading"
          class="display text-5xl uppercase sm:text-6xl"
        >
          My work
        </h2>
        <p class="mt-4 max-w-[58ch] text-lg text-(--ink-2)">
          The four parts of the job, and the story behind each one.
        </p>

        <div class="mt-10 border-t-2 border-(--line-strong)">
          <article
            v-for="item in work"
            :id="item.id"
            :key="item.id"
            class="grid scroll-mt-28 gap-6 border-b-2 border-(--line) py-10 lg:grid-cols-12"
          >
            <div class="lg:col-span-4">
              <h3 class="display text-[2.25rem] uppercase">
                {{ item.title }}
              </h3>
              <ul
                class="mt-4 flex flex-wrap gap-2"
                aria-label="Stations"
              >
                <li
                  v-for="code in item.stations"
                  :key="code"
                  class="flex items-center gap-2 border-2 border-(--line) px-2 py-1"
                >
                  <span class="stencil text-base">ST-{{ code }}</span>
                  <span class="marking text-[0.75rem]">{{ stationName(code) }}</span>
                </li>
              </ul>
            </div>
            <div class="max-w-[66ch] space-y-4 text-lg leading-relaxed text-(--ink-2) lg:col-span-8">
              <p
                v-for="(paragraph, p) in item.paragraphs"
                :key="p"
              >
                {{ paragraph }}
              </p>
            </div>
          </article>
        </div>
      </UContainer>
    </section>

    <section class="mt-24">
      <UContainer>
        <figure class="bg-(--tape) p-8 text-(--tape-ink) sm:p-12">
          <blockquote class="display max-w-[24ch] text-[clamp(2.25rem,5vw,3.75rem)] leading-[0.98]">
            I see AI like a car. The driver needs the skill. Without that skill, the car will not work properly, and you can crash. Using AI is the same.
          </blockquote>
          <figcaption class="mt-6 max-w-[58ch] text-lg leading-relaxed">
            That is why I still write code, review the code, and do the research. I want to use it well, and I want the work to get better.
          </figcaption>
        </figure>
      </UContainer>
    </section>

    <section
      class="mt-24"
      aria-labelledby="studio-heading"
    >
      <UContainer>
        <div class="grid gap-8 border-2 border-(--line-strong) bg-(--plate) p-8 sm:p-12 lg:grid-cols-12 lg:items-end">
          <div class="lg:col-span-8">
            <h2
              id="studio-heading"
              class="display text-5xl uppercase"
            >
              Teras Labs
            </h2>
            <p class="mt-4 max-w-[56ch] text-lg leading-relaxed text-(--ink-2)">
              Outside the day job I build
              <a
                href="https://teraslabs.com"
                target="_blank"
                rel="noopener"
                class="link-ink"
              >teraslabs.com</a>,
              a studio that helps people solve their digitalization problems.
            </p>
          </div>
          <div class="lg:col-span-4 lg:justify-self-end">
            <a
              href="https://teraslabs.com"
              target="_blank"
              rel="noopener"
              class="btn-line"
            >
              Visit Teras Labs
              <UIcon
                name="i-lucide-arrow-up-right"
                class="arrow size-4.5"
                aria-hidden="true"
              />
            </a>
          </div>
        </div>

        <div class="mt-10 flex flex-wrap gap-x-6 gap-y-2">
          <NuxtLink
            to="/posts"
            class="marking link-ink"
          >
            Read the posts
          </NuxtLink>
          <NuxtLink
            to="/showcase"
            class="marking link-ink"
          >
            The showcase
          </NuxtLink>
        </div>
      </UContainer>
    </section>
  </div>
</template>
