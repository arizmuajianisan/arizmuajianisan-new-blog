/**
 * Estimate reading time in minutes from a word count, assuming ~200 wpm.
 */
export function readingTime(words: number): number {
  return Math.max(1, Math.round(words / 200))
}

/**
 * Count words in a @nuxt/content body (minimark tree or plain nested nodes).
 * Walks every string leaf; tag names and props are skipped.
 */
export function countWords(node: unknown): number {
  if (typeof node === 'string') {
    return node.split(/\s+/).filter(Boolean).length
  }
  if (Array.isArray(node)) {
    // minimark element: [tag, props, ...children]
    if (typeof node[0] === 'string' && node.length >= 2 && typeof node[1] === 'object' && !Array.isArray(node[1])) {
      return node.slice(2).reduce((n: number, child) => n + countWords(child), 0)
    }
    return node.reduce((n: number, child) => n + countWords(child), 0)
  }
  if (node && typeof node === 'object') {
    const obj = node as Record<string, unknown>
    if ('value' in obj) return countWords(obj.value)
    if ('children' in obj) return countWords(obj.children)
  }
  return 0
}

/** Reading minutes for a content item with a body. */
export function readingMinutesOf(item: { body?: unknown }): number {
  return readingTime(countWords(item.body))
}
