import { ChevronDown } from 'lucide-react'
import { useId, useState, type ReactNode } from 'react'
import { cx } from '../ui/controls'

interface SectionProps {
  title: string
  icon: ReactNode
  summary?: string
  defaultOpen?: boolean
  children: ReactNode
}

/** Collapsible group in the customization panel. */
export function Section({ title, icon, summary, defaultOpen = false, children }: SectionProps) {
  const [open, setOpen] = useState(defaultOpen)
  const id = useId()
  return (
    <section className="border-b border-line last:border-b-0">
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen((o) => !o)}
          className="flex w-full items-center gap-3 px-5 py-4 text-start hover:bg-paper/70 focus-visible:bg-paper focus-visible:outline-none"
        >
          <span className="text-muted" aria-hidden>{icon}</span>
          <span className="flex-1">
            <span className="block text-[14.5px] font-semibold text-ink">{title}</span>
            {summary && !open && <span className="block truncate text-[12.5px] text-muted">{summary}</span>}
          </span>
          <ChevronDown size={18} aria-hidden className={cx('text-muted transition-transform', open && 'rotate-180')} />
        </button>
      </h3>
      <div id={id} hidden={!open} className="space-y-5 px-5 pb-6 pt-1">
        {children}
      </div>
    </section>
  )
}
