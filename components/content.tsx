/**
 * Single source of truth for the site's words.
 * The terminal (fs.tsx) and the read page (app/read) both render these.
 */
import type { ReactNode } from 'react'
import { RunLink } from './RunLink'
import teamData from './team.json'
import portfolioData from './portfolio.json'

export const TAGLINE =
  'We embed with ambitious companies to drive AI transformation, measured in metrics, not slide decks.'

/* ── types ─────────────────────────────────────────────────────── */

export type TeamMember = {
  slug: string
  name: string
  image: string
  year: string
  position?: string
  linkedin?: string
  email?: string
}

export type PastCompany = {
  slug: string
  name: string
  website: string
  description: string
  logo: string
}

export type Workstream = {
  slug: string
  title: string
  oneLiner: string
  body: ReactNode
  tracks: { name: string; detail: string }[]
  status: string
}

export type Engagement = {
  slug: string
  name: string
  kind: string
  credential: string
  website?: string
  summary: string
  status: string
  workstreams: Workstream[]
}

export const TEAM: TeamMember[] = teamData as TeamMember[]
export const PAST: Record<string, PastCompany[]> = portfolioData as Record<string, PastCompany[]>

/* ── engagements ───────────────────────────────────────────────── */

export const ENGAGEMENTS: Engagement[] = [
  {
    slug: 'modus-audit',
    name: 'Modus Audit',
    kind: 'AI for financial audit',
    credential: '$85M+ raised · backed by Lightspeed',
    summary:
      'Modus is rebuilding the financial audit around AI. We are hardening how they measure their agents, and building the engine that brings them new customers.',
    status: 'active · fall 2026',
    workstreams: [
      {
        slug: 'financial-audit-bench',
        title: 'Benchmarking FinancialAuditBench',
        oneLiner: 'A head-to-head arena for audit agents: every harness, every model, one config, run in parallel.',
        body: (
          <>
            FinancialAuditBench is Modus&apos;s open benchmark for AI agents doing real
            audit work: 45 tasks across six engagement binders, graded against expert
            rubrics. We are turning it into a head-to-head arena. Any agent harness,
            any frontier model, launched in parallel from a single config and graded
            exactly the same way, so that every change to the agent shows up as a
            number.
          </>
        ),
        tracks: [
          { name: 'harness integration', detail: 'plug new agent frameworks into the same tasks, prompts and grading' },
          { name: 'parallel runs', detail: 'one command fans out every model × harness setup at once' },
          { name: 'comparison & regressions', detail: 'per-task score, cost and runtime across runs, flagging anything that moved' },
        ],
        status: 'in progress, results soon',
      },
      {
        slug: 'growth-engineering',
        title: 'Growth engineering',
        oneLiner: 'Growth as an engineering problem: automated acquisition, relentless experimentation.',
        body: (
          <>
            Growth is an engineering problem. We write the code that brings Modus new
            customers: systems that find, qualify and reach the right buyers on their
            own, and the experimentation infrastructure to test every message, channel
            and funnel step. Most experiments fail, so we run a lot of them, quickly,
            and keep only what moves the number.
          </>
        ),
        tracks: [
          { name: 'automated client acquisition', detail: 'pipelines that source, qualify and reach audit buyers without a human in the loop' },
          { name: 'experimentation', detail: 'A/B infrastructure across messaging, channels and funnel steps' },
          { name: 'instrumentation', detail: 'every touchpoint tracked from first contact to signed engagement' },
        ],
        status: 'in progress, results soon',
      },
    ],
  },
  {
    slug: 'ascend-partners',
    name: 'Ascend Partners',
    kind: 'private equity',
    credential: '$2B+ private equity firm',
    summary:
      'With Ascend we build new AI products from zero in industries still run by hand, and take them to market.',
    status: 'active · fall 2026',
    workstreams: [
      {
        slug: 'trade-compliance',
        title: 'Customs brokerage',
        oneLiner: 'AI that audits tariff classifications and recovers duty that importers never knew they overpaid.',
        body: (
          <>
            We are tackling the customs brokerage space. Import duties are routinely
            overpaid because classification defaults to the safest and most expensive
            tariff code. Our system reviews classifications line by line, flags the
            correct HTS codes, and returns capital that importers never knew they had
            lost.
          </>
        ),
        tracks: [
          { name: 'classification audit', detail: 'line-by-line review of HTS codes against the actual goods' },
          { name: 'reclassification', detail: 'defensible, broker-ready proposals for the correct code' },
          { name: 'recovery', detail: 'quantifies the duty overpaid on every shipment' },
        ],
        status: 'rolling out to first customers',
      },
      {
        slug: 'public-sector',
        title: 'Government contracts',
        oneLiner: 'An engine that proactively finds high-value public contracts and turns them into bid-ready responses.',
        body: (
          <>
            Public procurement is a volume game that most firms play by hand. We are
            building an engine that proactively identifies high-value contract
            opportunities across federal, state, county and district levels, and turns
            them into bid-ready responses continuously, at a pace no bid team can match.
          </>
        ),
        tracks: [
          { name: 'opportunity discovery', detail: 'continuous scanning across every level of government' },
          { name: 'qualification', detail: 'ranks each opportunity by value and fit' },
          { name: 'response generation', detail: 'bid-ready drafts produced at volume' },
        ],
        status: 'in build',
      },
    ],
  },
]

/* ── shared pieces ─────────────────────────────────────────────── */

export function Initials({ name }: { name: string }) {
  const letters = name
    .replace(/\(.*?\)/g, '')
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
  return (
    <div className="term-initials" aria-hidden="true">
      {letters}
    </div>
  )
}

/* ── visual building blocks ────────────────────────────────────── */

/** Indeterminate progress bar drawn in block characters. */
export function StatusBar({ label }: { label: string }) {
  return (
    <p className="term-statusbar">
      <span className="term-statusbar-track" aria-hidden="true">
        [<span className="term-statusbar-fill">{'█'.repeat(6)}</span>
        <span className="term-statusbar-rest">{'░'.repeat(14)}</span>]
      </span>
      <span className="term-status">●</span>
      <span className="term-line--dim">{label}</span>
    </p>
  )
}

const ABOUT_TILES = [
  {
    icon: '>_',
    label: 'who we are',
    text: 'A student-run AI transformation team out of the Jerome Fisher M&T Program at Penn. Engineers and operators who would rather ship than advise.',
  },
  {
    icon: '⟳',
    label: 'what we do',
    text: 'We embed with ambitious companies, from venture-backed startups to private equity firms, find the highest-leverage workflow, and build the AI system that owns it.',
  },
  {
    icon: '↗',
    label: 'how we keep score',
    text: "Every engagement starts with a baseline metric and ends with how far we moved it. If it isn't measured, it didn't happen.",
  },
  {
    icon: '$',
    label: "how we're funded",
    text: 'The fund covers our own compute, tooling and operating costs, so every engagement is judged on outcomes, not fees.',
  },
]

/* ── pages ─────────────────────────────────────────────────────── */

export const AboutContent = () => (
  <div className="term-output">
    <div className="term-tiles">
      {ABOUT_TILES.map((t) => (
        <div key={t.label} className="term-tile">
          <span className="term-tile-icon" aria-hidden="true">
            {t.icon}
          </span>
          <p className="term-tile-label">{`// ${t.label}`}</p>
          <p className="term-tile-text">{t.text}</p>
        </div>
      ))}
    </div>
    <p className="term-line term-line--dim">
      next: <RunLink cmd="cat /model.md" href="#model">model.md</RunLink>{' '}
      &middot;{' '}
      <RunLink cmd="cd /engagements && ls" href="#engagements" kind="dir">engagements/</RunLink>
    </p>
  </div>
)

export const MODEL_STEPS = [
  { name: 'scope', detail: 'pick the workflow where AI moves a number that matters' },
  { name: 'baseline', detail: "measure today's accuracy, cost, cycle time, conversion" },
  { name: 'build', detail: "ship production systems with the company's team" },
  { name: 'experiment', detail: 'evals, A/B tests and regression checks on every change' },
  { name: 'hand off', detail: 'the system, dashboards and playbook stay with them' },
]

export const ModelContent = () => (
  <div className="term-output">
    <p className="term-para term-para--dim">
      Fewer projects, deeper. A small team embeds with one company for the semester and
      runs the same loop every time:
    </p>
    <ol className="term-pipeline">
      {MODEL_STEPS.map((s, i) => (
        <li key={s.name} className="term-pipeline-step">
          <span className="term-pipeline-n">{String(i + 1).padStart(2, '0')}</span>
          <span className="term-pipeline-name">{s.name}</span>
          <span className="term-pipeline-detail">{s.detail}</span>
        </li>
      ))}
    </ol>
    <p className="term-pipeline-loop" aria-hidden="true">
      <span>↺</span> experiment again until the number moves
    </p>
    <h2 className="term-h2">{'// what changed'}</h2>
    <p className="term-para term-para--dim">
      We used to scout Penn startups and back them with small grants. We moved to
      embedded engagements so we can go deeper and choose companies by how ambitious the
      problem is, wherever they are. Companies from the grant years are under{' '}
      <RunLink cmd="cd /engagements/past && tree" href="#past" kind="dir">engagements/past/</RunLink>.
    </p>
  </div>
)

export function EngagementHeader({ e }: { e: Engagement }) {
  return (
    <div className="term-company">
      <p className="term-company-kind">{e.kind}</p>
      <p className="term-company-name">{e.name}</p>
      <p className="term-company-cred">{e.credential}</p>
      <p className="term-company-status">
        <span className="term-status">●</span> {e.status}
      </p>
    </div>
  )
}

export function EngagementOverview({ e }: { e: Engagement }) {
  return (
    <div className="term-output">
      <EngagementHeader e={e} />
      <p className="term-para">{e.summary}</p>
      <p className="term-line term-line--dim">workstreams:</p>
      <ul className="term-branches" role="list">
        {e.workstreams.map((w) => (
          <li key={w.slug}>
            <RunLink cmd={`cat /engagements/${e.slug}/${w.slug}.md`} href={`#${e.slug}-${w.slug}`}>
              {`${w.slug}.md`}
            </RunLink>
            <span className="term-branches-detail">{w.oneLiner}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function WorkstreamContent({ e, w }: { e: Engagement; w: Workstream }) {
  return (
    <div className="term-output">
      <p className="term-line term-line--dim">
        {e.name} <span className="term-accent">&middot; {e.credential}</span>
      </p>
      <h2 className="term-h2 term-h2--big">{w.title}</h2>
      <p className="term-para">{w.body}</p>
      <ul className="term-branches" role="list">
        {w.tracks.map((t) => (
          <li key={t.name}>
            <span className="term-branches-name">{t.name}</span>
            <span className="term-branches-detail">{t.detail}</span>
          </li>
        ))}
      </ul>
      <StatusBar label={w.status} />
    </div>
  )
}

export const EngagementsReadme = () => (
  <div className="term-output">
    <div className="term-companies">
      {ENGAGEMENTS.map((e) => (
        <RunLink
          key={e.slug}
          cmd={`cat /engagements/${e.slug}/README.md`}
          href={`#${e.slug}`}
          kind="card"
        >
          <span className="term-company-kind">{e.kind}</span>
          <span className="term-company-name">{e.name}</span>
          <span className="term-company-cred">{e.credential}</span>
          <span className="term-company-ws">{e.workstreams.length} workstreams &rarr;</span>
        </RunLink>
      ))}
    </div>
    <p className="term-line term-line--dim">
      also:{' '}
      <RunLink cmd="cd /engagements/past && tree" href="#past" kind="dir">
        past/
      </RunLink>{' '}
      companies we backed under the previous grant model
    </p>
  </div>
)

export function MemberCard({ member }: { member: TeamMember }) {
  return (
    <div className="term-output">
      {member.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="term-member-image" src={member.image} alt={member.name} />
      ) : (
        <Initials name={member.name} />
      )}
      <dl className="term-kv">
        <dt>name</dt>
        <dd>{member.name}</dd>
        {member.position && (
          <>
            <dt>role</dt>
            <dd className="term-accent">{member.position}</dd>
          </>
        )}
        <dt>class</dt>
        <dd>{member.year}</dd>
        {member.linkedin && (
          <>
            <dt>linkedin</dt>
            <dd>
              <a className="term-link" href={member.linkedin} target="_blank" rel="noreferrer">
                {member.linkedin.replace(/^https?:\/\/(www\.)?/, '')}
              </a>
            </dd>
          </>
        )}
        {member.email && (
          <>
            <dt>email</dt>
            <dd>
              <a className="term-link" href={`mailto:${member.email}`}>
                {member.email}
              </a>
            </dd>
          </>
        )}
      </dl>
    </div>
  )
}

export function PastCompanyCard({ company, year }: { company: PastCompany; year: string }) {
  const isStealth = company.website === 'stealth'
  return (
    <div className="term-output">
      {company.logo && (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="term-member-image" src={company.logo} alt={company.name} />
      )}
      <dl className="term-kv">
        <dt>company</dt>
        <dd>{company.name}</dd>
        <dt>cohort</dt>
        <dd>{year}</dd>
        <dt>website</dt>
        <dd>
          {isStealth || !company.website ? (
            <span className="term-line--dim">stealth</span>
          ) : (
            <a className="term-link" href={company.website} target="_blank" rel="noreferrer">
              {company.website.replace(/^https?:\/\//, '').replace(/\/$/, '')}
            </a>
          )}
        </dd>
        {company.description && (
          <>
            <dt>about</dt>
            <dd>{company.description}</dd>
          </>
        )}
      </dl>
    </div>
  )
}

const coPresidents = TEAM.filter((m) => m.position === 'Co-President')

export const ApplyContent = () => (
  <div className="term-output">
    <div className="term-card">
      <p className="term-line term-line--dim">{'// companies'}</p>
      <p className="term-para">
        Have a workflow AI should own? Tell us the metric you want moved. We take on a
        small number of engagements each semester.
      </p>
      <RunLink cmd="contact" href="#contact" kind="cmd">
        &rarr; reach the co-presidents
      </RunLink>
    </div>
    <div className="term-card">
      <p className="term-line term-line--dim">{'// students'}</p>
      <p className="term-para">
        Recruiting for the next analyst cohort opens at the start of each fall
        semester. We look for people who build things and can show the numbers.
      </p>
      <RunLink cmd="cd /team && ls" href="#team" kind="dir">
        &rarr; meet the current team
      </RunLink>
    </div>
  </div>
)

export const ContactContent = () => (
  <div className="term-output">
    <dl className="term-kv">
      <dt>co-presidents</dt>
      <dd>
        <div className="term-kv-presidents">
          {coPresidents.map((m) => (
            <div key={m.slug}>
              <span className="term-line">{m.name}</span>
              <br />
              <a className="term-link" href={`mailto:${m.email}`}>
                {m.email}
              </a>
            </div>
          ))}
        </div>
      </dd>
      <dt>where</dt>
      <dd>Jerome Fisher M&amp;T &middot; University of Pennsylvania</dd>
    </dl>
  </div>
)
