export default defineAppConfig({
  // Contact routes shown on the homepage and About page.
  // Fill these in: leave a value empty to hide that route. When both are
  // empty, GitHub stands in as the primary contact.
  contact: {
    email: 'mailto:mail@arzlabserver.my.id',
    linkedin: 'https://www.linkedin.com/in/arizmuajianisan/',
    github: 'https://github.com/arizmuajianisan'
  },
  ui: {
    colors: {
      primary: 'tape',
      neutral: 'concrete'
    },
    // Open up line spacing on body copy for comfortable long-form reading.
    // leading-[1.75] is unitless, so it scales with the font size set on the
    // prose container (see ArticleShell).
    prose: {
      p: {
        base: 'leading-[1.75]'
      },
      li: {
        base: 'leading-[1.75]'
      }
    }
  }
})
