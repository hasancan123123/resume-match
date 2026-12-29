import { describe, expect, it } from 'vitest'
import { findSkills, matchResume } from './match'

const names = (text: string) => findSkills(text).map((m) => m.skill)

describe('findSkills', () => {
  it('tells apart names that contain each other', () => {
    expect(names('Java and JavaScript')).toEqual(['Java', 'JavaScript'])
    expect(names('React Native')).toEqual(['React Native'])
    expect(names('C, C++ and C#')).toEqual(['C', 'C++', 'C#'])
    expect(names('MySQL')).toEqual(['MySQL'])
    expect(names('ASP.NET Core')).toEqual(['.NET'])
  })

  it('maps different spellings to one skill', () => {
    expect(names('Postgres, k8s, NodeJS, Golang')).toEqual(['PostgreSQL', 'Kubernetes', 'Node.js', 'Go'])
  })

  it('ignores ordinary words that look like skills', () => {
    expect(names('You react quickly, go to market, excel, and take a rest in spring.')).toEqual([])
    expect(names('Go above and beyond with our R&D and C-level teams')).toEqual([])
  })

  it('understands Turkish postings', () => {
    expect(names('İletişim ve takım çalışması, iyi derecede İngilizce')).toEqual([
      'Communication', 'Teamwork', 'English',
    ])
  })

  it('returns offsets that point at the original text', () => {
    const text = 'I know Docker well'
    const [mention] = findSkills(text)
    expect(text.slice(mention!.start, mention!.end)).toBe('Docker')
  })
})

describe('matchResume', () => {
  it('weighs required skills twice as much as preferred ones', () => {
    const job = 'Requirements\n- Python\n\nNice to have\n- Docker'
    expect(matchResume('Python', job).score).toBe(67)
    expect(matchResume('Docker', job).score).toBe(33)
  })

  it('treats "is a plus" as preferred within the requirements', () => {
    const { skills } = matchResume('', 'Requirements:\n- Python\n- Docker is a plus')
    expect(skills.map((s) => [s.skill, s.priority])).toEqual([
      ['Python', 'required'], ['Docker', 'preferred'],
    ])
  })

  it('keeps a skill required if any section requires it', () => {
    const { skills } = matchResume('', 'Bonus\n- Docker\nRequirements\n- Docker')
    expect(skills).toEqual([{ skill: 'Docker', priority: 'required', mentions: 2, covered: false }])
  })

  it('skips the benefits section', () => {
    const { skills } = matchResume('', 'Requirements\n- SQL\nWhat we offer\n- English lessons')
    expect(skills.map((s) => s.skill)).toEqual(['SQL'])
  })

  it('has no score when the posting names no known skill', () => {
    expect(matchResume('Python', 'We are hiring.').score).toBeNull()
  })
})
