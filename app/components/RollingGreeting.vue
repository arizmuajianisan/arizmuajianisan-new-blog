<script setup lang="ts">
/**
 * A greeting that turns over between languages, like a sign panel rolling to
 * its next card. It always rotates; visitors whose system asks for reduced
 * motion get a plain crossfade instead of the slide. The first entry is what
 * search engines and screen readers get; the rest are visual only.
 *
 * Edit the list freely: `lang` is the BCP 47 tag so each word is announced
 * and shaped correctly.
 */
const greetings = [
  { text: 'Hello!', lang: 'en' },
  { text: 'こんにちは!', lang: 'ja' },
  { text: 'Halo!', lang: 'id' }
]

const HOLD_MS = 2600

const index = ref(0)
const current = computed(() => greetings[index.value]!)

let timer: ReturnType<typeof setInterval> | undefined

function start() {
  stop()
  timer = setInterval(() => {
    index.value = (index.value + 1) % greetings.length
  }, HOLD_MS)
}

function stop() {
  if (timer) clearInterval(timer)
  timer = undefined
}

function onVisibility() {
  if (document.hidden) stop()
  else start()
}

onMounted(() => {
  start()
  document.addEventListener('visibilitychange', onVisibility)
})

onBeforeUnmount(() => {
  stop()
  document.removeEventListener('visibilitychange', onVisibility)
})
</script>

<template>
  <span class="greeting">
    <span class="sr-only">{{ greetings[0]!.text }}</span>
    <span
      class="greeting-window"
      aria-hidden="true"
    >
      <Transition name="greet">
        <span
          :key="index"
          :lang="current.lang"
          class="greeting-word"
          :class="current.lang === 'ja' && 'greeting-word--ja'"
        >{{ current.text }}</span>
      </Transition>
    </span>
  </span>
</template>

<style scoped>
.greeting {
  display: block;
}

/* One line tall; words roll through it and are clipped at its edges. */
.greeting-window {
  position: relative;
  display: block;
  height: 1em;
  overflow: hidden;
  line-height: 1;
}

.greeting-word {
  display: block;
  white-space: nowrap;
}

/* Big Shoulders has no kana: set Japanese in a heavy gothic, scaled to sit on
   the same cap height as the condensed Latin. */
.greeting-word--ja {
  font-family: 'Noto Sans JP', var(--font-display);
  font-weight: 800;
  font-size: 0.78em;
  line-height: 1.28;
  letter-spacing: 0;
}

.greet-enter-active,
.greet-leave-active {
  transition: transform 520ms cubic-bezier(0.16, 1, 0.3, 1), opacity 520ms cubic-bezier(0.16, 1, 0.3, 1);
}

.greet-leave-active {
  position: absolute;
  inset: 0 auto auto 0;
}

.greet-enter-from {
  transform: translateY(100%);
}

.greet-leave-to {
  transform: translateY(-100%);
  opacity: 0;
}

/* Reduced motion: swap the word in place with a fade, no travel. */
@media (prefers-reduced-motion: reduce) {
  .greet-enter-active,
  .greet-leave-active {
    transition: opacity 400ms ease-out;
  }

  .greet-enter-from,
  .greet-leave-to {
    transform: none;
    opacity: 0;
  }
}
</style>
