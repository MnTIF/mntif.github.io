import type { Metadata } from 'next'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { WHOAMI_BANNER } from '@/components/commands'
import {
  AboutContent,
  ApplyContent,
  ContactContent,
  ENGAGEMENTS,
  EngagementHeader,
  Initials,
  ModelContent,
  PAST,
  TAGLINE,
  TEAM,
  WorkstreamContent,
} from '@/components/content'

export const metadata: Metadata = {
  title: 'M&T Innovation Fund · read mode',
  description: TAGLINE,
}

const NAV = [
  { id: 'about', label: 'about' },
  { id: 'model', label: 'how we work' },
  { id: 'engagements', label: 'engagements' },
  { id: 'team', label: 'team' },
  { id: 'contact', label: 'contact' },
]

/** A terminal-window frame: title bar with dots and a path, then the body. */
function Window({
  id,
  path,
  children,
  className = '',
}: {
  id?: string
  path: string
  children: ReactNode
  className?: string
}) {
  return (
    <section id={id} className={`read-window ${className}`}>
      <div className="read-window-bar">
        <span className="read-window-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="read-window-path">{path}</span>
      </div>
      <div className="read-window-body">{children}</div>
    </section>
  )
}

function SectionHead({ index, title, kicker }: { index: string; title: string; kicker: string }) {
  return (
    <header className="read-head">
      <span className="read-head-index">{index}</span>
      <h2 className="read-head-title">{title}</h2>
      <p className="read-head-kicker">{kicker}</p>
    </header>
  )
}

/** Decorative signal field: a grid of dots that pulse in a diagonal wave. */
function SignalField() {
  const cols = 14
  const rows = 9
  return (
    <div className="read-signal" aria-hidden="true" style={{ ['--cols' as string]: cols }}>
      {Array.from({ length: cols * rows }, (_, i) => {
        const x = i % cols
        const y = Math.floor(i / cols)
        return <span key={i} style={{ animationDelay: `${((x + y) * 0.11).toFixed(2)}s` }} />
      })}
    </div>
  )
}

export default function ReadPage() {
  return (
    <div className="read-shell">
      <header className="read-bar">
        <a className="read-brand" href="#top">
          <span className="term-brand-prompt">mtif</span>
          <span className="term-brand-sep">://</span>
          <span className="term-brand-path">read</span>
        </a>
        <nav className="read-nav" aria-label="Sections">
          {NAV.map((n) => (
            <a key={n.id} href={`#${n.id}`}>
              {n.label}
            </a>
          ))}
        </nav>
        <Link className="term-topbar-read" href="/">
          <span aria-hidden="true">&gt;_</span> terminal
        </Link>
      </header>

      <main id="top">
        <section className="read-hero">
          <div className="read-hero-copy">
            <pre className="term-ascii term-ascii--banner read-banner" aria-label="M&T Innovation Fund">
              {WHOAMI_BANNER}
            </pre>
            <h1 className="read-h1">{TAGLINE}</h1>
            <div className="read-cta">
              <a className="read-cta-primary" href="#engagements">
                see engagements &darr;
              </a>
              <Link className="read-cta-ghost" href="/">
                &gt;_ open the terminal
              </Link>
            </div>
          </div>
          <SignalField />
        </section>

        <div className="read-stats">
          {ENGAGEMENTS.map((e) => (
            <a key={e.slug} href={`#${e.slug}`} className="term-run--card">
              <span className="term-company-kind">now working with</span>
              <span className="term-company-name">{e.name}</span>
              <span className="term-company-cred">{e.credential}</span>
              <span className="term-company-ws">{e.workstreams.length} workstreams &rarr;</span>
            </a>
          ))}
        </div>

        <SectionHead index="01" title="About" kicker="who we are and how we keep score" />
        <Window id="about" path="~/about.md">
          <AboutContent />
        </Window>

        <SectionHead index="02" title="How we work" kicker="the same loop, every engagement" />
        <Window id="model" path="~/model.md">
          <ModelContent />
        </Window>

        <SectionHead index="03" title="Engagements" kicker="who we are building with right now" />
        <div id="engagements" className="read-stack">
          {ENGAGEMENTS.map((e) => (
            <Window key={e.slug} id={e.slug} path={`~/engagements/${e.slug}/`}>
              <EngagementHeader e={e} />
              <p className="term-para read-summary">{e.summary}</p>
              <div className="read-ws-grid">
                {e.workstreams.map((w) => (
                  <div key={w.slug} id={`${e.slug}-${w.slug}`} className="read-ws">
                    <p className="read-ws-file">{`${w.slug}.md`}</p>
                    <WorkstreamContent e={e} w={w} />
                  </div>
                ))}
              </div>
            </Window>
          ))}
          <Window id="past" path="~/engagements/past/" className="read-window--quiet">
            <p className="term-para term-para--dim">
              Companies we backed under the earlier grant model.
            </p>
            {Object.entries(PAST).map(([year, companies]) => (
              <div key={year} className="read-past">
                <span className="read-past-year">{year}</span>
                <ul className="read-past-list" role="list">
                  {companies.map((c) => {
                    const stealth = !c.website || c.website === 'stealth'
                    return (
                      <li key={c.slug}>
                        {c.logo ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={c.logo} alt="" />
                        ) : (
                          <span className="read-past-mark" aria-hidden="true">
                            {c.name[0]}
                          </span>
                        )}
                        {stealth ? (
                          <span>
                            {c.name} <span className="term-line--dim">· stealth</span>
                          </span>
                        ) : (
                          <a className="term-link" href={c.website} target="_blank" rel="noreferrer">
                            {c.name}
                          </a>
                        )}
                      </li>
                    )
                  })}
                </ul>
              </div>
            ))}
          </Window>
        </div>

        <SectionHead index="04" title="Team" kicker={`${TEAM.length} people · Jerome Fisher M&T`} />
        <Window id="team" path="~/team/">
          <div className="read-grid read-grid--team">
            {TEAM.map((m) => (
              <div key={m.slug} className="read-member">
                <div className="read-member-photo">
                  {m.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={m.image} alt={m.name} loading="lazy" />
                  ) : (
                    <Initials name={m.name} />
                  )}
                </div>
                <p className="read-member-name">{m.name}</p>
                <p className="term-line term-line--dim read-member-meta">
                  {m.position ? <span className="term-accent">{m.position} · </span> : null}
                  {m.year}
                </p>
                <p className="read-member-links">
                  {m.email && (
                    <a className="term-link" href={`mailto:${m.email}`}>
                      email
                    </a>
                  )}
                  {m.linkedin && (
                    <a className="term-link" href={m.linkedin} target="_blank" rel="noreferrer">
                      linkedin
                    </a>
                  )}
                </p>
              </div>
            ))}
          </div>
        </Window>

        <SectionHead index="05" title="Work with us" kicker="companies and students" />
        <div className="read-split">
          <Window id="apply" path="~/apply.md">
            <ApplyContent />
          </Window>
          <Window id="contact" path="~/contact.md">
            <ContactContent />
          </Window>
        </div>
      </main>

      <footer className="term-foot">
        <span>jerome fisher · management & technology · penn</span>
        <Link className="term-link" href="/">
          prefer the terminal? &rarr;
        </Link>
      </footer>
    </div>
  )
}
