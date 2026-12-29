import { useMemo, useRef, useState } from 'react'
import { matchResume, type Mention, type SkillResult } from './lib/match'
import { readFile } from './lib/readFile'
import { SAMPLE_JOB, SAMPLE_RESUME } from './sample'

export function App() {
  const [resume, setResume] = useState(SAMPLE_RESUME)
  const [job, setJob] = useState(SAMPLE_JOB)
  const [active, setActive] = useState<string | null>(null)
  const result = useMemo(() => matchResume(resume, job), [resume, job])

  const covered = new Set(result.skills.filter((s) => s.covered).map((s) => s.skill))
  const asked = new Set(result.skills.map((s) => s.skill))
  const isSample = resume === SAMPLE_RESUME && job === SAMPLE_JOB
  const missing = result.skills.filter((s) => !s.covered)

  return (
    <main>
      <header>
        <p className="brand">Resume Match</p>
        <h1>{headline(resume, job, result.skills)}</h1>
        {result.score !== null && resume.trim() && (
          <div className="score">
            <div className="bar" role="img" aria-label={`Match: ${result.score} percent`}>
              <span style={{ width: `${result.score}%` }} />
            </div>
            <p>{result.score}% match. Required skills count double.</p>
          </div>
        )}
        {isSample && (
          <p className="sample">
            This is an example.{' '}
            <button className="link" onClick={() => { setResume(''); setJob('') }}>
              Clear it and use your own
            </button>
          </p>
        )}
      </header>

      <div className="papers">
        <Paper
          title="Job posting"
          text={job}
          onChange={setJob}
          mentions={result.jobMentions}
          tone={(skill) => (covered.has(skill) ? 'have' : 'missing')}
          active={active}
          placeholder="Paste the job posting here."
        />
        <Paper
          title="Your resume"
          text={resume}
          onChange={setResume}
          mentions={result.resumeMentions}
          tone={(skill) => (asked.has(skill) ? 'have' : 'extra')}
          active={active}
          placeholder="Paste your resume here, or open a PDF."
          allowFile
        />
      </div>

      {result.skills.length > 0 && (
        <section className="lists" aria-label="Skills">
          <SkillList
            title="Missing, required"
            skills={missing.filter((s) => s.priority === 'required')}
            empty="Nothing. You cover every required skill."
            tone="missing" active={active} onPick={setActive}
          />
          <SkillList
            title="Missing, nice to have"
            skills={missing.filter((s) => s.priority === 'preferred')}
            empty="Nothing missing here."
            tone="missing" active={active} onPick={setActive}
          />
          <SkillList
            title="Covered"
            skills={result.skills.filter((s) => s.covered)}
            empty="No overlap yet."
            tone="have" active={active} onPick={setActive}
          />
        </section>
      )}

      <footer>
        Your resume stays in this browser tab. Add a missing skill only if you really have it; this tool
        compares words, it can't judge experience.
      </footer>
    </main>
  )
}

function headline(resume: string, job: string, skills: SkillResult[]) {
  if (!job.trim()) return 'Paste a job posting to see which skills it asks for.'
  if (skills.length === 0) return "No known skills found in this posting. Check that you pasted all of it."
  if (!resume.trim()) return `This job asks for ${skills.length} ${skills.length === 1 ? 'skill' : 'skills'}. Add your resume to compare.`
  return `Your resume covers ${skills.filter((s) => s.covered).length} of the ${skills.length} skills this job asks for.`
}

type Tone = 'have' | 'missing' | 'extra'

interface PaperProps {
  title: string
  text: string
  onChange: (text: string) => void
  mentions: Mention[]
  tone: (skill: string) => Tone
  active: string | null
  placeholder: string
  allowFile?: boolean
}

function Paper({ title, text, onChange, mentions, tone, active, placeholder, allowFile }: PaperProps) {
  const [editing, setEditing] = useState(false)
  const [error, setError] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const showEditor = editing || !text

  async function open(file: File | undefined) {
    if (!file) return
    setError('')
    try {
      const content = await readFile(file)
      if (!content.trim()) {
        setError('No text found in this file. If it is a scan, paste the text instead.')
        return
      }
      onChange(content)
      setEditing(false)
    } catch {
      setError("This file couldn't be read. Try another PDF or paste the text instead.")
    }
  }

  return (
    <section className="paper" aria-label={title}>
      <div className="paper-head">
        <h2>{title}</h2>
        {allowFile && (
          <>
            <button onClick={() => input.current?.click()}>Open file</button>
            <input
              ref={input} type="file" accept=".pdf,.txt,.md" hidden aria-label="Resume file"
              onChange={(e) => { void open(e.target.files?.[0]); e.target.value = '' }}
            />
          </>
        )}
        {text && <button onClick={() => setEditing(!editing)}>{editing ? 'Show highlights' : 'Edit text'}</button>}
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      {showEditor ? (
        <textarea
          aria-label={title} value={text} placeholder={placeholder} spellCheck={false}
          onChange={(e) => { setEditing(true); onChange(e.target.value) }}
          onPaste={(e) => { if (!text) { e.preventDefault(); onChange(e.clipboardData.getData('text')); setEditing(false) } }}
        />
      ) : (
        <div className="text" tabIndex={0}>{highlight(text, mentions, tone, active)}</div>
      )}
    </section>
  )
}

function highlight(text: string, mentions: Mention[], tone: (skill: string) => Tone, active: string | null) {
  const parts: React.ReactNode[] = []
  let position = 0
  for (const { skill, start, end } of mentions) {
    parts.push(text.slice(position, start))
    parts.push(
      <mark key={start} className={`${tone(skill)}${active === skill ? ' active' : ''}`}>
        {text.slice(start, end)}
      </mark>,
    )
    position = end
  }
  parts.push(text.slice(position))
  return parts
}

interface SkillListProps {
  title: string
  skills: SkillResult[]
  empty: string
  tone: Tone
  active: string | null
  onPick: (skill: string | null) => void
}

function SkillList({ title, skills, empty, tone, active, onPick }: SkillListProps) {
  return (
    <div>
      <h2>{title}</h2>
      {skills.length === 0 ? <p>{empty}</p> : (
        <ul>
          {skills.map(({ skill, mentions }) => (
            <li key={skill}>
              <button
                className={`skill ${tone}`} aria-pressed={active === skill}
                title={`Mentioned ${mentions === 1 ? 'once' : `${mentions} times`} in the posting`}
                onClick={() => onPick(active === skill ? null : skill)}
              >
                {skill}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
