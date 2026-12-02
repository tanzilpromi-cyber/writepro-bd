import { useState } from 'react'
import { defaultState, useStore } from '../store/store'
import { useT } from '../i18n'
import { PageHeader, Section } from '../components/ui'
import { useAiAvailable } from '../components/AiAssist'
import type { Goal, SupportMode } from '../types'
import { useL } from '../i18n'
import { useInstall } from '../lib/pwa'
import { buildExport, downloadText, exportFileName, inFrame, parseImport } from '../lib/exportData'
import { clearBackup, getBackup, parseRepo } from '../lib/githubSync'
import { getGemini, pickModel, setGemini } from '../lib/gemini'
import { migrate } from '../store/store'
import { href } from '../router'

const MODES: { m: SupportMode; title: string; en: string; bn: string }[] = [
  { m: 'beginner', title: 'Beginner mode', en: 'Detailed Bangla explanations shown alongside English lessons.', bn: 'ইংরেজি পাঠের পাশাপাশি বিস্তারিত বাংলা ব্যাখ্যা।' },
  { m: 'intermediate', title: 'Intermediate mode', en: 'Primarily English; Bangla explanations one tap away for difficult concepts.', bn: 'মূলত ইংরেজি; কঠিন বিষয়ে এক ক্লিকে বাংলা ব্যাখ্যা।' },
  { m: 'advanced', title: 'Advanced mode', en: 'English-dominant; small Bangla hints available on demand.', bn: 'ইংরেজি-প্রধান; প্রয়োজনে ছোট বাংলা ইঙ্গিত।' },
]

export default function Preferences() {
  const t = useT()
  const { state, update, replace, syncStatus } = useStore()
  const ai = useAiAvailable()
  const [key, setKey] = useState(state.apiKey ?? '')
  const [confirmReset, setConfirmReset] = useState(false)
  const [msg, setMsg] = useState('')

  return (
    <div className="mx-auto grid max-w-3xl gap-6 fade-in">
      <PageHeader title={t('prefs')} />
      <Section title="Profile">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-1 text-sm" htmlFor="p-name"><span className="font-medium">Name</span><input id="p-name" className="input" value={state.name} onChange={e => update(s => { s.name = e.target.value })} /></label>
          <label className="grid gap-1 text-sm" htmlFor="p-goal"><span className="font-medium">Goal</span>
            <select id="p-goal" className="input" value={state.goal} onChange={e => update(s => { s.goal = e.target.value as Goal })}>
              {(['BCS', 'Bank', 'IBA', 'University', 'Job', 'General'] as Goal[]).map(g => <option key={g}>{g}</option>)}</select></label>
          <fieldset className="grid gap-1 text-sm"><legend className="font-medium">Daily session length</legend>
            <div className="flex flex-wrap gap-2">{([30, 45, 60, 90] as const).map(m => <label key={m} className="flex items-center gap-1.5"><input type="radio" name="session-min" className="accent-[rgb(var(--navy))]" checked={(state.sessionMinutes ?? 60) === m} onChange={() => update(s => { s.sessionMinutes = m })} />{m} min</label>)}</div>
            <span className="text-xs text-muted">Each part of the daily session is scaled to fit. 60 minutes is the course design; shorter days cover less practice.</span></fieldset>
          <label className="grid gap-1 text-sm" htmlFor="p-week"><span className="font-medium">Weekly writing goal (words)</span><input id="p-week" type="number" min={200} step={100} className="input" value={state.weeklyGoal} onChange={e => update(s => { s.weeklyGoal = Math.max(200, Number(e.target.value) || 1500) })} /></label>
        </div>
      </Section>

      <InstallSection />

      <Section title="Bangla support (বাংলা সহায়তা)">
        <div className="grid gap-2">
          {MODES.map(o => (
            <label key={o.m} className={`flex cursor-pointer gap-3 rounded-lg border p-3 ${state.support === o.m ? 'border-navy bg-navy-soft/60' : 'border-line'}`}>
              <input type="radio" name="support" className="mt-1 accent-[rgb(var(--navy))]" checked={state.support === o.m} onChange={() => update(s => { s.support = o.m })} />
              <span><span className="font-medium">{o.title}</span><span className="block text-sm text-muted">{o.en}</span><span className="bn block text-sm text-muted" lang="bn">{o.bn}</span></span>
            </label>
          ))}
        </div>
        <label className="mt-3 flex items-start gap-2 text-sm"><input type="checkbox" className="mt-1 accent-[rgb(var(--navy))]" checked={state.supportAuto} onChange={e => update(s => { s.supportAuto = e.target.checked })} />
          <span>Reduce Bangla support automatically when my accuracy stays high. (When you repeat the same mistake three times, its Bangla explanation still opens automatically.)</span></label>
      </Section>

      <Section title="Interface">
        <div className="flex flex-wrap gap-6 text-sm">
          <fieldset><legend className="mb-1 font-medium">Language</legend>
            <div className="flex gap-2">{(['en', 'bn'] as const).map(l => <label key={l} className="flex items-center gap-1.5"><input type="radio" name="lang" className="accent-[rgb(var(--navy))]" checked={state.uiLang === l} onChange={() => update(s => { s.uiLang = l })} /><span className={l === 'bn' ? 'bn' : ''}>{l === 'en' ? 'English' : 'বাংলা'}</span></label>)}</div></fieldset>
          <fieldset><legend className="mb-1 font-medium">Theme</legend>
            <div className="flex gap-3">{(['system', 'light', 'dark'] as const).map(th => <label key={th} className="flex items-center gap-1.5 capitalize"><input type="radio" name="theme" className="accent-[rgb(var(--navy))]" checked={state.theme === th} onChange={() => update(s => { s.theme = th })} />{th}</label>)}</div></fieldset>
        </div>
        <p className="mt-3 text-xs text-muted">The Bangla interface translates navigation, buttons and guidance. English examples, exam questions and writing exercises stay in English on purpose.</p>
      </Section>

      <Section title="AI evaluation">
        <p className="text-sm">{ai.checking ? 'Checking…' : ai.via === 'claude.ai' ? 'AI evaluation is active through your claude.ai account. Claude asks your permission the first time; no key is needed.' : ai.via === 'Google Gemini' ? 'AI evaluation is active with your Google Gemini key, stored in this browser only.' : ai.via === 'WRITEPRO server' ? 'AI evaluation is active through the WRITEPRO server. The API key is held on the server; none is stored in your browser.' : ai.via === 'API key' ? 'AI evaluation is active with your Anthropic API key.' : 'AI evaluation is not available in this view. The app uses its rule-based engine, clearly labelled.'}</p>
        {ai.via !== 'WRITEPRO server' && <details className="mt-3 text-sm" open={!ai.available && !ai.checking}>
          <summary className="cursor-pointer font-medium text-navy">Self-hosted: use an Anthropic API key</summary>
          <p className="mt-2 text-muted">Only needed if you run WritePro BD outside claude.ai. The key is stored in this browser only (never synced), and requests go directly from your browser to Anthropic. Anyone with access to this browser profile could read it, so use a key with a spending limit. Site owners should use the server-side proxy instead (server/ai-proxy.mjs), so that no key is kept in any browser.</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <input id="p-key" type="password" autoComplete="off" className="input max-w-sm" value={key} onChange={e => setKey(e.target.value)} placeholder="sk-ant-…" aria-label="Anthropic API key" />
            <button className="btn-primary" onClick={() => { update(s => { s.apiKey = key.trim() || undefined }); setMsg(key.trim() ? 'Key saved on this device.' : 'Key removed.') }}>Save key</button>
          </div>
        </details>}
        {ai.via !== 'claude.ai' && ai.via !== 'WRITEPRO server' && <GeminiKey onChange={setMsg} />}
        {ai.available && <p className="mt-3 text-sm"><a className="font-medium text-navy hover:underline" href={href('calibrate')}>Check the AI's accuracy (calibration)</a></p>}
        {msg && <p className="mt-2 text-sm text-good">{msg}</p>}
      </Section>

      <DeviceSync />

      <Section title="Your data">
        <p className="text-sm text-muted">{syncStatus === 'local' ? 'Progress is saved in this browser only. Export it regularly as a backup, or to move it to another device.' : 'Progress is saved in this browser and synced privately to your claude.ai account, so it follows you across devices.'}</p>
        <DataTools />
        <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-4">
          {!confirmReset ? <button className="btn-ghost text-bad" onClick={() => setConfirmReset(true)}>Reset all progress</button> : (
            <span className="flex flex-wrap items-center gap-2 text-sm">This deletes lessons, writing, vocabulary and exam history.
              <button className="btn-primary bg-bad" onClick={() => { replace({ ...defaultState(), apiKey: state.apiKey }); setConfirmReset(false); setMsg('All progress was reset.') }}>Yes, reset everything</button>
              <button className="btn-quiet" onClick={() => setConfirmReset(false)}>Cancel</button></span>)}
        </div>
      </Section>
    </div>
  )
}

function DataTools() {
  const { state, replace } = useStore()
  const [copied, setCopied] = useState<string | null>(null)
  const [pending, setPending] = useState<null | { state: import('../types').UserState; summary: string }>(null)
  const [err, setErr] = useState('')
  const [done, setDone] = useState('')
  function doExport() {
    const text = buildExport(state)
    if (!inFrame() && downloadText(exportFileName(state), text)) { setDone('Progress file saved to your downloads.'); return }
    // Inside the claude.ai viewer downloads are blocked: copy the data instead.
    setCopied(text)
    navigator.clipboard?.writeText(text).then(() => setDone('Progress data copied. Paste it into a text file and save it as .json.'), () => setDone('Select the text below and copy it into a file.'))
  }
  function load(text: string) {
    setErr(''); setDone('')
    const r = parseImport(text, state.apiKey)
    if (!r.ok) { setErr(r.error); return }
    setPending({ state: r.state, summary: r.summary })
  }
  return (
    <div className="mt-3 grid gap-3 text-sm">
      <div className="flex flex-wrap gap-2">
        <button className="btn-ghost" onClick={doExport}>Export progress</button>
        <label className="btn-ghost cursor-pointer">Import progress<input type="file" accept="application/json,.json" className="sr-only" onChange={async e => { const f = e.target.files?.[0]; if (f) load(await f.text()); e.target.value = '' }} /></label>
        <a className="btn-ghost" href={href('learnerreport')}>Progress report</a>
      </div>
      {copied && <textarea className="input h-24 font-mono text-xs" readOnly value={copied} onFocus={e => e.target.select()} aria-label="Exported progress data" />}
      {!copied && <details><summary className="cursor-pointer text-muted">Import by pasting the data instead</summary><textarea className="input mt-2 h-24 font-mono text-xs" placeholder="Paste exported progress data here" onChange={e => e.target.value.trim().startsWith('{') && load(e.target.value)} aria-label="Paste progress data" /></details>}
      {pending && (
        <div className="rounded-md border border-warn/40 bg-warn/5 p-3">
          <p><b>Replace your current progress with this file?</b> {pending.summary}. Your current progress on this device will be overwritten; export it first if you want to keep it.</p>
          <div className="mt-2 flex gap-2"><button className="btn-primary" onClick={() => { replace(pending.state); setPending(null); setDone('Progress imported.') }}>Yes, import</button><button className="btn-quiet" onClick={() => setPending(null)}>Cancel</button></div>
        </div>)}
      {err && <p className="text-bad">{err}</p>}
      {done && <p className="text-good">{done}</p>}
    </div>
  )
}

function InstallSection() {
  const L = useL()
  const ins = useInstall()
  const steps: Record<typeof ins.platform, [string, string][]> = {
    ios: [['Open this page in Safari.', 'Safari-তে এই পেজটি খুলুন।'], ['Tap the Share button (square with an arrow).', 'Share বোতাম (তীরচিহ্নসহ বর্গ) চাপুন।'], ['Choose "Add to Home Screen", then "Add".', '"Add to Home Screen" বেছে "Add" চাপুন।']],
    android: [['Open this page in Chrome.', 'Chrome-এ এই পেজটি খুলুন।'], ['Tap the ⋮ menu at the top right.', 'ওপরে ডানদিকের ⋮ মেনু চাপুন।'], ['Choose "Install app" (or "Add to Home screen").', '"Install app" (বা "Add to Home screen") বেছে নিন।']],
    desktop: [['Open this page in Chrome or Edge.', 'Chrome বা Edge-এ এই পেজটি খুলুন।'], ['Click the install icon at the right end of the address bar (a screen with a down arrow).', 'অ্যাড্রেস বারের ডানদিকের install আইকনে ক্লিক করুন।'], ['Click "Install". The app opens in its own window and appears in your Start menu or Applications.', '"Install" চাপুন। অ্যাপটি আলাদা উইন্ডোতে খুলবে।']],
  }
  return (
    <Section title={L('Install as an app', 'অ্যাপ হিসেবে ইনস্টল করুন')}>
      {ins.installed ? <p className="text-sm">{L('WritePro BD is installed and running as an app on this device.', 'এই ডিভাইসে WritePro BD অ্যাপ হিসেবে ইনস্টল করা আছে।')}</p>
        : !ins.available ? <p className="text-sm text-muted">{L('Installing works when WritePro BD is opened from its website address (https://…). This copy is embedded or opened from a file, so it cannot be installed from here.', 'ওয়েবসাইট ঠিকানা (https://…) থেকে খুললে ইনস্টল করা যায়। এই কপিটি অন্য পেজের ভেতরে বা ফাইল থেকে খোলা, তাই এখান থেকে ইনস্টল করা যাবে না।')}</p>
        : (
          <div className="grid gap-3 text-sm">
            <p className="text-muted">{L('Install it on your phone or computer to open it from your home screen, in its own window, even without internet. Your progress stays on this device.', 'ফোন বা কম্পিউটারে ইনস্টল করলে হোম স্ক্রিন থেকে আলাদা উইন্ডোতে, এমনকি ইন্টারনেট ছাড়াও খোলা যাবে। আপনার অগ্রগতি এই ডিভাইসেই থাকবে।')}</p>
            {ins.canPrompt && <div><button className="btn-primary" onClick={() => ins.prompt()}>{L('Install WritePro BD', 'WritePro BD ইনস্টল করুন')}</button></div>}
            <ol className="ml-5 list-decimal grid gap-1">{steps[ins.platform].map(([en, bn]) => <li key={en}>{L(en, bn)}</li>)}</ol>
          </div>
        )}
    </Section>
  )
}

/** Sync progress between the learner's own devices through a private GitHub repository. */
function DeviceSync() {
  const { gh, replace, state } = useStore()
  const [repo, setRepo] = useState('')
  const [token, setToken] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [restored, setRestored] = useState('')
  const backup = getBackup()
  async function connect() {
    setErr('')
    const r = parseRepo(repo)
    if (!r) { setErr('Enter the repository as owner/name, for example tanzil/writepro-progress.'); return }
    if (!token.trim()) { setErr('Paste the GitHub token.'); return }
    setBusy(true)
    const ok = await gh.connect({ ...r, token: token.trim(), path: 'progress.json' })
    setBusy(false)
    if (ok) setToken('')
  }
  const when = gh.lastSync ? new Date(gh.lastSync).toLocaleString() : null
  return (
    <Section title="Sync between your devices">
      <p className="text-sm">Use the same progress on your phone and your computer. Your progress is saved in a private file in <b>your own GitHub repository</b>; no Claude account, subscription or server is needed.</p>
      {inFrame() && !gh.enabled ? <p className="mt-3 rounded-md border border-warn/30 bg-warn/5 p-3 text-sm">Device sync works on the website and the installed app, not inside the claude.ai viewer (it cannot contact GitHub from here). Open the website version to set it up; inside claude.ai, progress is saved to your claude.ai account instead.</p> : gh.enabled ? (
        <div className="mt-3 grid gap-2 text-sm" data-ghsync>
          <p><span className={`rounded px-1.5 py-0.5 text-xs font-medium ${gh.status === 'error' ? 'bg-bad/10 text-bad' : gh.status === 'syncing' ? 'bg-warn/10 text-warn' : 'bg-good/10 text-good'}`}>{gh.status === 'error' ? 'Sync problem' : gh.status === 'syncing' ? 'Syncing…' : 'Synced'}</span>
            {when && <span className="ml-2 text-muted">Last synced {when}</span>}</p>
          {gh.message && <p className={gh.status === 'error' ? 'text-bad' : 'text-muted'}>{gh.message}</p>}
          <div className="flex flex-wrap gap-2"><button className="btn-primary" onClick={() => gh.syncNow()}>Sync now</button><button className="btn-ghost" onClick={() => gh.disconnect()}>Disconnect this device</button></div>
          <p className="text-xs text-muted">Changes upload a few seconds after you make them, and the newest progress downloads when you open the app. Use one device at a time; if both change at once, the newer version is kept and the other is saved here as a backup.</p>
        </div>
      ) : (
        <div className="mt-3 grid gap-3 text-sm">
          <details className="rounded-md border border-line p-3" open>
            <summary className="cursor-pointer font-medium">One-time setup (about 5 minutes)</summary>
            <ol className="mt-2 grid list-decimal gap-1.5 pl-5">
              <li>On github.com, create a new <b>private</b> repository, for example <code>writepro-progress</code>. Leave it empty.</li>
              <li>Create a token at <b>github.com/settings/personal-access-tokens/new</b> (fine-grained token): Repository access → <b>Only select repositories</b> → choose that repository; Permissions → <b>Contents: Read and write</b>. Generate it and copy it.</li>
              <li>Paste the repository and the token below, then press <b>Connect</b>.</li>
              <li>On your other device, open the app, come to this page and connect the <b>same repository</b>. Your progress appears there.</li>
            </ol>
            <p className="mt-2 text-xs text-muted">The token is stored only in this browser and is never exported or sent anywhere except GitHub. Because it can open only that one repository, it cannot touch your other code.</p>
          </details>
          <label className="grid gap-1" htmlFor="gh-repo"><span className="font-medium">Repository</span>
            <input id="gh-repo" className="input" placeholder="your-username/writepro-progress" value={repo} onChange={e => setRepo(e.target.value)} autoComplete="off" /></label>
          <label className="grid gap-1" htmlFor="gh-token"><span className="font-medium">GitHub token</span>
            <input id="gh-token" type="password" className="input" placeholder="github_pat_…" value={token} onChange={e => setToken(e.target.value)} autoComplete="off" /></label>
          <div><button className="btn-primary" disabled={busy} onClick={connect}>{busy ? 'Connecting…' : 'Connect'}</button></div>
          {(err || (gh.status === 'error' && gh.message)) && <p className="text-bad">{err || gh.message}</p>}
        </div>
      )}
      {backup && (
        <div className="mt-3 rounded-md border border-warn/30 bg-warn/5 p-3 text-sm">
          <p>A backup of this device&apos;s progress from {new Date(backup.at).toLocaleString()} was kept when newer progress arrived from another device.</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button className="btn-ghost" onClick={() => { replace(migrate({ ...backup.state, apiKey: state.apiKey })); clearBackup(); setRestored('This device\'s backup was restored and will now sync to your other device.') }}>Restore this backup</button>
            <button className="btn-quiet" onClick={() => { clearBackup(); setRestored('Backup deleted.') }}>Delete backup</button>
          </div>
        </div>
      )}
      {restored && <p className="mt-2 text-sm text-good">{restored}</p>}
    </Section>
  )
}

/** Google Gemini key (free tier available) for AI feedback on the website. Stored in this browser only. */
function GeminiKey({ onChange }: { onChange: (m: string) => void }) {
  const saved = getGemini()
  const [val, setVal] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  async function save() {
    const k = val.trim()
    if (!/^AIza[0-9A-Za-z_-]{30,}$/.test(k)) { setErr('This does not look like a Google AI key (it should start with "AIza").'); return }
    setBusy(true); setErr('')
    try { const model = await pickModel(k); setGemini({ key: k, model }); setVal(''); onChange(`Gemini key saved on this device. Model: ${model}.`) }
    catch (e) { setErr(e instanceof Error ? e.message : 'The key could not be checked.') }
    setBusy(false)
  }
  return (
    <details className="mt-3 text-sm" open={!saved}>
      <summary className="cursor-pointer font-medium text-navy">{saved ? 'Google Gemini key: saved on this device' : 'Free option: use a Google Gemini API key'}</summary>
      {saved ? (
        <div className="mt-2 grid gap-2">
          <p>A Gemini key is saved on this device{saved.model ? <> (model <code>{saved.model}</code>)</> : null}. AI feedback, marking and hints now use Gemini.</p>
          <div><button className="btn-ghost" onClick={() => { setGemini(null); onChange('Gemini key removed from this device.') }}>Remove key</button></div>
        </div>
      ) : (
        <div className="mt-2 grid gap-2">
          <ol className="list-decimal pl-5 text-muted">
            <li>Get a key at <b>aistudio.google.com/apikey</b> (sign in with Google → Create API key).</li>
            <li>Paste it here and press <b>Save and test</b>. The app checks the key and picks a fast Gemini model.</li>
            <li>Do the same on your other device. The key is not synced.</li>
          </ol>
          <div className="flex flex-wrap gap-2">
            <input id="p-gemini" type="password" autoComplete="off" className="input max-w-sm" value={val} onChange={e => setVal(e.target.value)} placeholder="AIza…" aria-label="Google Gemini API key" />
            <button className="btn-primary" disabled={busy || !val.trim()} onClick={save}>{busy ? 'Checking…' : 'Save and test'}</button>
          </div>
          {err && <p className="text-bad">{err}</p>}
        </div>
      )}
      <p className="mt-2 text-xs text-muted">The key is stored only in this browser: never in the app&apos;s code, exports or your GitHub progress file. Never paste it into a chat or a public place. In Google Cloud you can restrict it to your website address so others cannot use it. Gemini&apos;s free tier has daily limits, and its feedback has not been calibrated for this course; the Calibration page can check it.</p>
    </details>
  )
}
