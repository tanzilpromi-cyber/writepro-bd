import { useState, type ReactNode } from 'react'
import { href, type Page } from '../router'
import { useT, type TKey } from '../i18n'
import { streak, useStore } from '../store/store'
import { Icon } from './Icon'

const NAV: { page: Page; key: TKey; icon: string }[] = [
  { page: 'dashboard', key: 'dashboard', icon: 'home' },
  { page: 'today', key: 'today', icon: 'clock' },
  { page: 'program', key: 'program', icon: 'target' },
  { page: 'path', key: 'path', icon: 'path' },
  { page: 'grammar', key: 'grammar', icon: 'grammar' },
  { page: 'vocab', key: 'vocab', icon: 'vocab' },
  { page: 'lab', key: 'lab', icon: 'lab' },
  { page: 'reading', key: 'reading', icon: 'reading' },
  { page: 'essay', key: 'essay', icon: 'essay' },
  { page: 'compose', key: 'compose', icon: 'path' },
  { page: 'translate', key: 'translate', icon: 'translate' },
  { page: 'practice', key: 'practice', icon: 'practice' },
  { page: 'coach', key: 'coach', icon: 'coach' },
  { page: 'mock', key: 'mock', icon: 'mock' },
  { page: 'progress', key: 'progress', icon: 'progress' },
  { page: 'preferences', key: 'prefs', icon: 'prefs' },
]
const MOBILE: Page[] = ['dashboard', 'today', 'program', 'coach']
const matches = (cur: Page, p: Page) => cur === p || (p === 'path' && cur === 'lesson') || (p === 'program' && (cur === 'exam' || cur === 'report'))

function Brand() {
  return (
    <a href={href('dashboard')} className="flex items-center gap-2.5">
      <span className="grid h-8 w-8 place-items-center rounded-md bg-navy font-display text-[15px] font-bold text-navy-ink">W</span>
      <span className="leading-tight">
        <span className="block font-display text-[1.05rem] font-semibold text-ink">WritePro BD</span>
        <span className="block text-[11px] text-muted">English writing, step by step</span>
      </span>
    </a>
  )
}

function LangToggle() {
  const { state, update } = useStore()
  return (
    <div className="inline-flex rounded-md border border-line bg-surface p-0.5 text-xs font-medium" role="group" aria-label="Interface language">
      {(['en', 'bn'] as const).map(l => (
        <button key={l} onClick={() => update(s => { s.uiLang = l })} aria-pressed={state.uiLang === l}
          className={`rounded px-2.5 py-1 ${state.uiLang === l ? 'bg-navy text-navy-ink' : 'text-muted hover:text-ink'} ${l === 'bn' ? 'bn' : ''}`}>
          {l === 'en' ? 'English' : 'বাংলা'}
        </button>
      ))}
    </div>
  )
}

export function Layout({ page, children }: { page: Page; children: ReactNode }) {
  const t = useT()
  const { state, syncStatus, gh } = useStore()
  const [drawer, setDrawer] = useState(false)
  const st = streak(state)

  const navList = (onClick?: () => void) => (
    <nav className="grid gap-0.5">
      {NAV.map(n => (
        <a key={n.page} href={href(n.page)} onClick={onClick}
          className={`flex items-center gap-3 rounded-md px-3 py-2 text-[0.92rem] transition-colors ${matches(page, n.page) ? 'bg-navy-soft font-semibold text-navy' : 'text-muted hover:bg-sunken hover:text-ink'}`}
          aria-current={matches(page, n.page) ? 'page' : undefined}>
          <Icon name={n.icon} size={18} />{t(n.key)}
        </a>
      ))}
    </nav>
  )

  return (
    <div className="min-h-screen">
      {/* Skip link (M10): the first Tab stop; jumps past the menu without changing the hash route. */}
      <a href="#main-content" className="skip-link" onClick={e => { e.preventDefault(); const m = document.getElementById('main-content'); m?.focus(); m?.scrollIntoView() }}>Skip to content</a>
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-line bg-surface px-3 pb-4 pt-5 lg:flex" style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 1.25rem)' }}>
        <div className="mb-6 px-2"><Brand /></div>
        <div className="min-h-0 flex-1 overflow-y-auto">{navList()}</div>
        <div className="mt-4 border-t border-line px-2 pt-3 text-[11px] text-faint">
          {gh.enabled ? (gh.status === 'error' ? 'Device sync problem: see Settings' : gh.status === 'syncing' ? 'Syncing with your devices…' : 'Synced with your devices') : syncStatus === 'local' ? 'Progress saved on this device' : syncStatus === 'error' ? 'Cloud sync failed; saved on this device' : syncStatus === 'syncing' ? 'Saving to your account…' : 'Progress synced to your account'}
        </div>
      </aside>

      <div className="lg:pl-60">
        {/* Top bar */}
        <header className="gutter sticky z-20 flex h-14 items-center justify-between gap-3 border-b border-line bg-surface/95 backdrop-blur" style={{ top: 'env(safe-area-inset-top, 0px)' }}>
          <div className="lg:hidden"><Brand /></div>
          <div className="hidden lg:block" />
          <div className="flex items-center gap-2">
            <a href={href('today')} className="hidden items-center gap-1.5 rounded-md border border-line px-2.5 py-1 text-xs font-medium text-ink hover:bg-sunken sm:inline-flex" title={t('streak')}>
              <Icon name="flame" size={15} className={st > 0 ? 'text-gold' : 'text-faint'} /><span className="tnum">{st}</span>
            </a>
            <LangToggle />
          </div>
        </header>

        <main id="main-content" tabIndex={-1} className="gutter mx-auto max-w-6xl pb-28 pt-6 outline-none lg:pb-12">{children}</main>
      </div>

      {/* Mobile bottom bar */}
      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-line bg-surface lg:hidden"
        style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)', paddingLeft: 'env(safe-area-inset-left, 0px)', paddingRight: 'env(safe-area-inset-right, 0px)' }}>
        {MOBILE.map(p => {
          const n = NAV.find(x => x.page === p)!
          return (
            <a key={p} href={href(p)} className={`flex flex-col items-center gap-0.5 py-2 text-[10.5px] ${matches(page, p) ? 'font-semibold text-navy' : 'text-muted'}`}>
              <Icon name={n.icon} size={20} /><span className="max-w-full truncate px-1">{n.page === 'program' ? (t('program').includes('৩৬৫') ? 'প্রোগ্রাম' : 'Program') : n.page === 'today' ? (t('today').includes('আজ') ? 'আজ' : 'Today') : t(n.key).replace('AI Writing ', '').replace('এআই রাইটিং ', '')}</span>
            </a>
          )
        })}
        <button onClick={() => setDrawer(true)} className="flex flex-col items-center gap-0.5 py-2 text-[10.5px] text-muted" aria-label={t('more')}>
          <Icon name="menu" size={20} /><span>{t('more')}</span>
        </button>
      </nav>

      {drawer && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
          <button className="absolute inset-0 bg-black/40" onClick={() => setDrawer(false)} aria-label="Close menu" />
          <div className="fade-in absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto rounded-t-xl border-t border-line bg-surface p-4"
            style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 1rem)' }}>
            <div className="mb-3 flex items-center justify-between"><Brand /><button className="btn-quiet px-2" onClick={() => setDrawer(false)} aria-label="Close"><Icon name="x" /></button></div>
            {navList(() => setDrawer(false))}
          </div>
        </div>
      )}
    </div>
  )
}
