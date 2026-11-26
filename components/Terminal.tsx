'use client'

import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import Link from 'next/link'
import { QUICK_LINKS, findCommand, parse, type CmdCtx, type Theme } from './commands'
import { RunContext } from './RunLink'
import { formatPrompt } from './fs'
import { relativizeCommand } from './paths'
import { SlashMenu, filteredSlashCommands } from './SlashMenu'
import { CompletionsMenu } from './CompletionsMenu'
import { complete } from './complete'

type Entry = {
  id: number
  cwd: string
  input: string
  output: ReactNode | null
  hidePrompt?: boolean
}

type GuideOption = {
  label: string
  hint: string
  commands: string[]
}

const THEME_KEY = 'mtif-theme'
const GUIDE_OPTIONS: GuideOption[] = [
  { label: 'About the fund', hint: 'read about.md', commands: ['cat /about.md'] },
  { label: 'Team', hint: 'list team files', commands: ['cd /team && ls'] },
  {
    label: 'Co-presidents',
    hint: 'view Karthik and Vivasvat',
    commands: ['cat /team/karthik-kaligotla.md', 'cat /team/vivasvat-rastogi.md'],
  },
  { label: 'How we work', hint: 'read model.md', commands: ['cat /model.md'] },
  { label: 'Engagements', hint: 'current companies', commands: ['cd /engagements && ls'] },
  { label: 'Past engagements', hint: 'the grant years', commands: ['cd /engagements/past && tree'] },
  { label: 'Apply', hint: 'read application info', commands: ['cat /apply.md'] },
  { label: 'Contact', hint: 'read contact.md', commands: ['cat /contact.md'] },
  { label: 'Blog', hint: 'open blog page', commands: ['/blog'] },
  { label: 'Read as a normal page', hint: 'open /read', commands: ['read'] },
]

function readTheme(): Theme {
  if (typeof window === 'undefined') return 'dark'
  const stored = window.localStorage.getItem(THEME_KEY)
  return stored === 'light' ? 'light' : 'dark'
}

export function Terminal() {
  const [entries, setEntries] = useState<Entry[]>([])
  const [cwd, setCwd] = useState<string>('/')
  const [input, setInput] = useState('')
  const [history, setHistory] = useState<string[]>([])
  const [historyIdx, setHistoryIdx] = useState<number | null>(null)
  const [theme, setThemeState] = useState<Theme>('dark')
  const [slashOpen, setSlashOpen] = useState(false)
  const [slashIndex, setSlashIndex] = useState(0)
  const [completions, setCompletions] = useState<{ name: string; isDir: boolean }[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [guideOpen, setGuideOpen] = useState(false)
  const [guideIndex, setGuideIndex] = useState(0)
  const [reducedMotion, setReducedMotion] = useState(false)

  const inputRef = useRef<HTMLInputElement>(null)
  const mainRef = useRef<HTMLElement>(null)
  const scrollEndRef = useRef<HTMLDivElement>(null)
  const lastEntryRef = useRef<HTMLDivElement>(null)
  const nextScrollModeRef = useRef<'bottom' | 'entry-start'>('bottom')
  const seededRef = useRef(false)
  const idRef = useRef(0)
  const promptId = useId()

  const setTheme = useCallback((t: Theme) => {
    setThemeState(t)
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(THEME_KEY, t)
      document.documentElement.setAttribute('data-theme', t)
    }
  }, [])

  const navigate = useCallback((href: string) => {
    if (typeof window !== 'undefined') window.location.assign(href)
  }, [])

  const clear = useCallback(() => {
    setEntries([])
  }, [])

  const openGuide = useCallback(() => {
    setGuideOpen(true)
    setGuideIndex(0)
    setCompletions(null)
    setSlashOpen(false)
    inputRef.current?.focus()
  }, [])

  const runLine = useCallback(
    (raw: string, options?: { skipHistory?: boolean }) => {
      const trimmed = raw.trim()
      if (!trimmed) return
      if (!options?.skipHistory) {
        setHistory((h) => (h[h.length - 1] === trimmed ? h : [...h, trimmed]).slice(-50))
      }
      setHistoryIdx(null)
      setError(null)

      const entryCwd = cwd
      const entryId = ++idRef.current
      // `a && b` runs in order, with each step seeing the directory the last one left.
      let localCwd = cwd
      const outputs: ReactNode[] = []
      let cleared = false
      for (const segment of trimmed.split('&&').map((p) => p.trim()).filter(Boolean)) {
        const { name, args } = parse(segment)
        const cmd = findCommand(name)
        if (!cmd) {
          outputs.push(
            <p key={outputs.length} className="term-line term-line--err">
              command not found: {name} - try &apos;help&apos;, &apos;guide&apos;, or just click something
            </p>,
          )
          break
        }
        const ctx: CmdCtx = {
          cwd: localCwd,
          setCwd: (p: string) => {
            localCwd = p
            setCwd(p)
          },
          clear,
          setTheme,
          theme,
          navigate,
          history,
          openGuide,
        }
        if (cmd.name === 'clear' || cmd.name === '/clear') cleared = true
        const out = cmd.run(args, ctx)
        if (out) outputs.push(<div key={outputs.length}>{out}</div>)
      }

      if (cleared) return
      setEntries((e) => [
        ...e,
        { id: entryId, cwd: entryCwd, input: trimmed, output: outputs.length ? outputs : null },
      ])
    },
    [clear, cwd, history, navigate, openGuide, setTheme, theme],
  )

  /** Clicking a highlighted name: show it being typed, then run it. */
  const runFromClick = useCallback(
    (command: string) => {
      setGuideOpen(false)
      setSlashOpen(false)
      setCompletions(null)
      setInput('')
      nextScrollModeRef.current = 'entry-start'
      runLine(command)
    },
    [runLine],
  )

  const selectGuideOption = useCallback(
    (index: number) => {
      const option = GUIDE_OPTIONS[index]
      if (!option) return
      setGuideOpen(false)
      setInput('')
      for (const command of option.commands) runLine(command)
    },
    [runLine],
  )

  useEffect(() => {
    if (seededRef.current) return
    seededRef.current = true
    const initial = readTheme()
    setTheme(initial)
    setReducedMotion(window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    runLine('whoami', { skipHistory: true })
    runLine('ls', { skipHistory: true })
  }, [runLine, setTheme])

  useEffect(() => {
    const behavior: ScrollBehavior = reducedMotion ? 'auto' : 'smooth'

    if (entries.length <= 2) {
      requestAnimationFrame(() => {
        mainRef.current?.scrollTo({ top: 0, behavior: 'auto' })
      })
      return
    }

    if (nextScrollModeRef.current === 'entry-start') {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          const main = mainRef.current
          const entry = lastEntryRef.current
          if (!main || !entry) return

          const isTallOutput = entry.offsetHeight > main.clientHeight * 0.58
          if (isTallOutput) {
            main.scrollTo({
              top: Math.max(0, entry.offsetTop - main.offsetTop),
              behavior,
            })
          } else {
            main.scrollTo({ top: main.scrollHeight, behavior })
          }
          nextScrollModeRef.current = 'bottom'
        })
      })
      return
    }

    requestAnimationFrame(() => {
      const main = mainRef.current
      if (main) main.scrollTo({ top: main.scrollHeight, behavior })
    })
  }, [entries.length, reducedMotion])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      const typing =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      if (!typing && e.key === '/') {
        e.preventDefault()
        inputRef.current?.focus()
        setInput('/')
        setSlashOpen(true)
        setGuideOpen(false)
        setSlashIndex(0)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (guideOpen) {
      selectGuideOption(guideIndex)
      return
    }
    if (slashOpen) {
      const list = filteredSlashCommands(input)
      const pick = list[slashIndex]
      if (pick) {
        setInput(pick.name + ' ')
        setSlashOpen(false)
        inputRef.current?.focus()
        return
      }
    }
    runLine(input)
    setInput('')
    setSlashOpen(false)
    setCompletions(null)
  }

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value
    setInput(v)
    if (error) setError(null)
    setCompletions(null)
    if (v.startsWith('/') && !v.includes(' ')) {
      setSlashOpen(true)
      setGuideOpen(false)
      setSlashIndex(0)
    } else {
      setSlashOpen(false)
    }
  }

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (guideOpen) {
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        setGuideIndex((i) => (i + 1) % GUIDE_OPTIONS.length)
        return
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault()
        setGuideIndex((i) => (i - 1 + GUIDE_OPTIONS.length) % GUIDE_OPTIONS.length)
        return
      }
      if (e.key === 'Enter') {
        e.preventDefault()
        selectGuideOption(guideIndex)
        return
      }
      if (e.key === 'Escape') {
        e.preventDefault()
        setGuideOpen(false)
        return
      }
    }

    if (e.key === '?' && input === '') {
      e.preventDefault()
      const helpCmd = findCommand('help')
      if (helpCmd) {
        const output = helpCmd.run([], {
          cwd,
          setCwd,
          clear,
          setTheme,
          theme,
          navigate,
          history,
          openGuide,
        })
        const entryId = ++idRef.current
        setEntries((entries) => [...entries, { id: entryId, cwd, input: '?', output }])
        setHistory((h) => (h[h.length - 1] === '?' ? h : [...h, '?']).slice(-50))
        setHistoryIdx(null)
      }
      return
    }

    if (slashOpen) {
      const list = filteredSlashCommands(input)
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        setSlashIndex((i) => (list.length === 0 ? 0 : (i + 1) % list.length))
        return
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault()
        setSlashIndex((i) => (list.length === 0 ? 0 : (i - 1 + list.length) % list.length))
        return
      }
      if (e.key === 'Tab') {
        e.preventDefault()
        const pick = list[slashIndex]
        if (pick) {
          setInput(pick.name + ' ')
          setSlashOpen(false)
        }
        return
      }
      if (e.key === 'Escape') {
        e.preventDefault()
        setSlashOpen(false)
        return
      }
    }

    if (e.key === 'Tab') {
      e.preventDefault()
      const el = inputRef.current
      const cursor = el?.selectionStart ?? input.length
      const result = complete(input, cursor, cwd)
      if (!result) return
      if (result.value !== input) {
        setInput(result.value)
        requestAnimationFrame(() => {
          const node = inputRef.current
          if (node) {
            node.selectionStart = result.cursor
            node.selectionEnd = result.cursor
          }
        })
      }
      if (result.listing && result.listing.length > 0) {
        setCompletions(result.listing)
      } else {
        setCompletions(null)
      }
      return
    }

    if (e.key === 'ArrowUp') {
      if (history.length === 0) return
      e.preventDefault()
      const next = historyIdx === null ? history.length - 1 : Math.max(0, historyIdx - 1)
      setHistoryIdx(next)
      setInput(history[next])
    } else if (e.key === 'ArrowDown') {
      if (history.length === 0 || historyIdx === null) return
      e.preventDefault()
      const next = historyIdx + 1
      if (next >= history.length) {
        setHistoryIdx(null)
        setInput('')
      } else {
        setHistoryIdx(next)
        setInput(history[next])
      }
    } else if (e.key === 'Escape') {
      setInput('')
      setError(null)
      setCompletions(null)
      setGuideOpen(false)
    }
  }

  const runContext = useMemo(() => ({ run: runFromClick, cwd }), [runFromClick, cwd])

  const promptPath = useMemo(() => formatPrompt(cwd), [cwd])

  const focusInput = () => {
    inputRef.current?.focus()
  }

  return (
    <RunContext.Provider value={runContext}>
    <div className="term-shell">
      <header className="term-topbar">
        <span className="term-topbar-brand">
          <span className="term-brand-prompt">mtif</span>
          <span className="term-brand-sep">://</span>
          <span className="term-brand-path">ai transformation</span>
        </span>
        <Link className="term-topbar-read" href="/read/">
          view as page <span aria-hidden="true">&rarr;</span>
        </Link>
      </header>
      <main
        ref={mainRef}
        className="term-main"
        aria-live="polite"
        aria-atomic="false"
        id="term-output"
        onClick={(e) => {
          const t = e.target as HTMLElement
          if (t.closest('a, button')) return
          if (window.getSelection()?.toString()) return
          focusInput()
        }}
      >
        <div className="term-scrollback">
          {entries.map((entry, i) => (
            <div
              className="term-entry"
              key={entry.id}
              ref={i === entries.length - 1 ? lastEntryRef : undefined}
            >
              {!entry.hidePrompt && (
                <p className="term-entry-prompt">
                  <span className="term-brand-prompt">mtif</span>
                  <span className="term-brand-sep">:</span>
                  <span className="term-brand-path">{formatPrompt(entry.cwd)}</span>
                  <span className="term-brand-sep">$</span>
                  <span className="term-entry-input"> {entry.input}</span>
                </p>
              )}
              {entry.output && <div className="term-entry-output">{entry.output}</div>}
            </div>
          ))}
          <div ref={scrollEndRef} />
        </div>
      </main>

      <form className="term-prompt-wrap" onSubmit={onSubmit} role="search">
        {guideOpen && (
          <GuideMenu index={guideIndex} onIndexChange={setGuideIndex} onPick={selectGuideOption} />
        )}
        {completions && !slashOpen && <CompletionsMenu items={completions} />}
        {slashOpen && (
          <SlashMenu
            query={input}
            index={slashIndex}
            onIndexChange={setSlashIndex}
            onPick={(cmd) => {
              setInput(cmd.name + ' ')
              setSlashOpen(false)
              focusInput()
            }}
          />
        )}
        <nav className="term-quick" aria-label="quick commands">
          <span className="term-quick-label">jump to</span>
          {QUICK_LINKS.map((q) => (
            <button
              type="button"
              key={q.label}
              className="term-quick-chip"
              title={`run: ${relativizeCommand(q.cmd, cwd)}`}
              onClick={() => runFromClick(relativizeCommand(q.cmd, cwd))}
            >
              {q.label}
            </button>
          ))}
        </nav>
        <div className="term-prompt">
          <label htmlFor={promptId} className="term-prompt-label">
            <span className="term-brand-prompt">mtif</span>
            <span className="term-brand-sep">:</span>
            <span className="term-brand-path">{promptPath}</span>
            <span className="term-brand-sep">$</span>
          </label>
          <input
            id={promptId}
            ref={inputRef}
            className="term-prompt-input"
            type="text"
            inputMode="text"
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            value={input}
            onChange={onChange}
            onKeyDown={onKeyDown}
            placeholder="type a command, or click anything highlighted"
            aria-describedby={error ? `${promptId}-err` : undefined}
          />
        </div>
        {error && (
          <p id={`${promptId}-err`} role="alert" className="term-error">
            {error}
          </p>
        )}
      </form>

      <footer className="term-foot">
        <span>jerome fisher · management & technology · penn</span>
        <span className="term-foot-key">
          <kbd>help</kbd> commands · <kbd>guide</kbd> menu · <kbd>/</kbd> shortcuts · theme: {theme}
        </span>
      </footer>
    </div>
    </RunContext.Provider>
  )
}

function GuideMenu({
  index,
  onIndexChange,
  onPick,
}: {
  index: number
  onIndexChange: (i: number) => void
  onPick: (i: number) => void
}) {
  return (
    <div className="term-guide-menu" role="listbox" aria-label="Guide menu">
      <p className="term-guide-title">What do you want to view?</p>
      {GUIDE_OPTIONS.map((option, i) => (
        <button
          type="button"
          key={option.label}
          role="option"
          aria-selected={i === index}
          className={`term-guide-item${i === index ? ' term-guide-item--active' : ''}`}
          onMouseEnter={() => onIndexChange(i)}
          onMouseDown={(e) => {
            e.preventDefault()
            onPick(i)
          }}
        >
          <span className="term-guide-marker">{i === index ? '>' : ' '}</span>
          <span className="term-guide-label">{option.label}</span>
          <span className="term-guide-hint">{option.hint}</span>
        </button>
      ))}
      <p className="term-guide-help">Use arrows, Enter, or click. Escape closes.</p>
    </div>
  )
}
