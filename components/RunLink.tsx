'use client'

import { createContext, useContext } from 'react'
import type { ReactNode } from 'react'
import { relativizeCommand } from './paths'

/** Provided by the terminal; absent on the /read page. */
export const RunContext = createContext<{ run: (command: string) => void; cwd: string } | null>(null)

/**
 * Something the visitor can click instead of typing.
 * In the terminal it runs `cmd` (hover shows the command it will run).
 * On the read page it becomes an ordinary link to `href`, or plain text.
 */
export function RunLink({
  cmd,
  href,
  children,
  kind = 'file',
}: {
  cmd: string
  href?: string
  children: ReactNode
  kind?: 'file' | 'dir' | 'cmd' | 'card'
}) {
  const term = useContext(RunContext)
  if (!term) {
    const cls = kind === 'card' ? 'term-run--card' : 'term-link'
    if (href) return <a className={cls} href={href}>{children}</a>
    return <span className={kind === 'card' ? cls : undefined}>{children}</span>
  }
  // commands are written with absolute paths; show and run them relative to where you are
  const relative = relativizeCommand(cmd, term.cwd)
  return (
    <button
      type="button"
      className={`term-run term-run--${kind}`}
      data-cmd={relative}
      title={`run: ${relative}`}
      onClick={(e) => {
        e.stopPropagation()
        term.run(relative)
      }}
    >
      {children}
    </button>
  )
}
