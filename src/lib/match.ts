import { SKILLS, type Skill } from './skills'

export interface Mention {
  skill: string
  start: number
  end: number
}

export type Priority = 'required' | 'preferred'
type Section = Priority | 'ignored'

export interface SkillResult {
  skill: string
  priority: Priority
  /** How many times the job posting mentions it. */
  mentions: number
  covered: boolean
}

export interface MatchResult {
  skills: SkillResult[]
  jobMentions: Mention[]
  resumeMentions: Mention[]
  /** 0 to 100, or null when no known skill appears in the posting. */
  score: number | null
}

/** A required skill counts twice as much as a nice-to-have. */
const WEIGHT: Record<Priority, number> = { required: 2, preferred: 1 }

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/**
 * Unicode-aware word boundaries. `\b` fails for "C++" and ".NET", and splits
 * words at Turkish letters. Excluding + and # stops "C" matching inside "C++".
 */
const wholeWord = (source: string) => `(?<![\\p{L}\\p{N}_])(?:${source})(?![\\p{L}\\p{N}_+#])`

const compile = (skill: Skill): RegExp[] => {
  const patterns: RegExp[] = []
  if (skill.aliases) {
    const longestFirst = [...skill.aliases].sort((a, b) => b.length - a.length)
    patterns.push(new RegExp(wholeWord(longestFirst.map(escape).join('|')), 'giu'))
  }
  if (skill.exact) patterns.push(new RegExp(wholeWord(skill.exact.source), 'gu'))
  return patterns
}

const COMPILED = SKILLS.map((skill) => ({ name: skill.name, patterns: compile(skill) }))

/** Finds every skill in the text. Where two overlap, the longer wins: "React Native" is not "React". */
export function findSkills(text: string): Mention[] {
  const found: Mention[] = []
  for (const { name, patterns } of COMPILED) {
    for (const pattern of patterns) {
      for (const match of text.matchAll(pattern)) {
        found.push({ skill: name, start: match.index, end: match.index + match[0].length })
      }
    }
  }
  found.sort((a, b) => b.end - b.start - (a.end - a.start) || a.start - b.start)

  const kept: Mention[] = []
  for (const mention of found) {
    if (!kept.some((k) => mention.start < k.end && k.start < mention.end)) kept.push(mention)
  }
  return kept.sort((a, b) => a.start - b.start)
}

const PREFERRED = /nice[- ]to[- ]have|preferred|bonus|(?:is|are|as) (?:a|an) (?:\w+ )?(?:plus|advantage)|pluses|tercih|artı/iu
const REQUIRED = /requirement|qualification|must[- ]have|what you|who you are|skills|responsibilit|aranan|gerekli|beklenti|sorumluluk/iu
const IGNORED = /benefits|perks|we offer|what you.ll get|about us|sunduklarımız|yan haklar|hakkımızda/iu

const isHeading = (line: string) =>
  line.length > 0 && line.length <= 60 && !/^[-*•–\d]/.test(line) && !/[.,;]$/.test(line)

/** Works out which section of the posting each line belongs to. */
function sectionsByLine(text: string): { start: number; end: number; section: Section }[] {
  let current: Section = 'required'
  let offset = 0
  return text.split('\n').map((raw) => {
    const line = raw.trim()
    let section = current
    if (isHeading(line) && findSkills(line).length === 0) {
      if (IGNORED.test(line)) current = 'ignored'
      else if (PREFERRED.test(line)) current = 'preferred'
      else if (REQUIRED.test(line)) current = 'required'
      section = current
    } else if (current === 'required' && PREFERRED.test(line)) {
      section = 'preferred' // "Docker is a plus" inside a list of requirements
    }
    const start = offset
    offset += raw.length + 1
    return { start, end: offset, section }
  })
}

export function matchResume(resume: string, job: string): MatchResult {
  const resumeMentions = findSkills(resume)
  const owned = new Set(resumeMentions.map((m) => m.skill))
  const lines = sectionsByLine(job)
  const jobMentions: Mention[] = []
  const bySkill = new Map<string, SkillResult>()

  for (const mention of findSkills(job)) {
    const section = lines.find((l) => mention.start >= l.start && mention.start < l.end)?.section
    if (!section || section === 'ignored') continue
    jobMentions.push(mention)
    const known = bySkill.get(mention.skill)
    if (known) {
      known.mentions++
      if (section === 'required') known.priority = 'required'
    } else {
      bySkill.set(mention.skill, {
        skill: mention.skill,
        priority: section,
        mentions: 1,
        covered: owned.has(mention.skill),
      })
    }
  }

  const skills = [...bySkill.values()].sort(
    (a, b) => WEIGHT[b.priority] - WEIGHT[a.priority] || b.mentions - a.mentions,
  )
  const total = skills.reduce((sum, s) => sum + WEIGHT[s.priority], 0)
  const covered = skills.reduce((sum, s) => sum + (s.covered ? WEIGHT[s.priority] : 0), 0)
  return { skills, jobMentions, resumeMentions, score: total ? Math.round((covered / total) * 100) : null }
}
