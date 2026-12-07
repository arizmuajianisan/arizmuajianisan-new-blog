/**
 * The six stations of the floor: the disciplines the work spans.
 *
 * Each post is assigned to one station from its tags (see `stationFor`), so the
 * homepage floor plan and the /posts station filter stay in sync without any
 * extra frontmatter. `work` lines are facts from the About page; keep them true.
 */
export interface Station {
  id: string
  code: string
  name: string
  /** One line: what this station has produced at work. */
  work: string
  /** About-page anchor that tells the full story, when there is one. */
  story?: string
  tags: string[]
}

export const stations: Station[] = [
  {
    id: 'software',
    code: '01',
    name: 'Software',
    work: 'Designed a superapp: sign in once, and the rest of the system is inside. An ERP.',
    story: '/about#lead-tech',
    tags: ['python', 'conda', 'vitepress', 'documentation', 'wordpress', 'ai', 'nullclaw', 'tutorial']
  },
  {
    id: 'infrastructure',
    code: '02',
    name: 'Infrastructure',
    work: 'Replaced hand deploys with Docker and Jenkins, and grew an engineer into DevOps.',
    story: '/about#it-manager',
    tags: ['docker', 'ci-cd', 'github-actions', 'github', 'dependabot', 'deployment', 'automation', 'traefik', 'self-hosted', 'qemu']
  },
  {
    id: 'network',
    code: '03',
    name: 'Network',
    work: 'Tunnels and reverse proxies in front of self-hosted services.',
    tags: ['cloudflare', 'cloudflare tunnel', 'network', 'reverse proxy']
  },
  {
    id: 'systems',
    code: '04',
    name: 'Systems',
    work: 'Zabbix on endpoints and servers, so a problem is heard before the floor reports it.',
    story: '/about#it-manager',
    tags: ['linux', 'ubuntu', 'grub', 'windows', 'terminal', 'powershell', 'shortcuts', 'downloads', 'organization']
  },
  {
    id: 'hardware',
    code: '05',
    name: 'Hardware & IoT',
    work: 'An ESP32 jig controller that does a PLC\'s job, with over-the-air updates. Adopted by the group.',
    story: '/about#iot',
    tags: ['hardware', 'iot', 'esp32', 'firmware']
  },
  {
    id: 'leadership',
    code: '06',
    name: 'Leadership',
    work: 'Lead tech for more than eleven years. One stack, chosen and kept, so the next person can continue.',
    story: '/about#lead-tech',
    tags: ['project-management', 'leantime', 'productivity', 'mindfulness']
  }
]

const fallback = stations[0]!

// Tools that appear across nearly every post say little about the station, so
// they count for half: a Cloudflare Tunnel post run in Docker is still Network.
const generalTags = new Set(['docker', 'self-hosted'])

/** The station a post belongs to: the one its tags match most specifically. */
export function stationFor(tags: string[] = []): Station {
  const normalized = tags.map(t => t.trim().toLowerCase())
  let best = fallback
  let bestScore = 0
  for (const station of stations) {
    const score = normalized
      .filter(t => station.tags.includes(t))
      .reduce((sum, t) => sum + (generalTags.has(t) ? 0.5 : 1), 0)
    if (score > bestScore) {
      best = station
      bestScore = score
    }
  }
  return best
}

export function stationById(id?: string | null): Station | undefined {
  return stations.find(s => s.id === id)
}
