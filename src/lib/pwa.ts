// Installable-app support (PWA). Works only when the app is served from a website over HTTPS
// (or localhost). Inside the claude.ai artifact or a file opened from disk it does nothing.
import { useEffect, useState } from 'react'

interface InstallPromptEvent extends Event { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> }

let deferred: InstallPromptEvent | null = null
const listeners = new Set<() => void>()
const notify = () => listeners.forEach(f => f())

const inFrame = () => { try { return window.self !== window.top } catch { return true } }

/** True when this copy can be installed: a real website with a manifest, not an embedded frame. */
export const installable = () =>
  /^https?:$/.test(location.protocol) && !!document.querySelector('link[rel="manifest"]') && !inFrame()

export const isInstalled = () =>
  window.matchMedia?.('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true

export function setupPwa() {
  if (!installable()) return
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e as InstallPromptEvent; notify() })
  window.addEventListener('appinstalled', () => { deferred = null; notify() })
  if ('serviceWorker' in navigator) window.addEventListener('load', () => { navigator.serviceWorker.register('./sw.js').catch(() => { /* offline support unavailable */ }) })
}

export type Platform = 'ios' | 'android' | 'desktop'
const platform = (): Platform => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) ? 'ios' : /android/i.test(navigator.userAgent) ? 'android' : 'desktop'

export function useInstall() {
  const [, force] = useState(0)
  useEffect(() => { const f = () => force(n => n + 1); listeners.add(f); return () => { listeners.delete(f) } }, [])
  return {
    available: installable(),
    installed: isInstalled(),
    canPrompt: !!deferred,
    platform: platform(),
    async prompt() { if (!deferred) return; await deferred.prompt(); await deferred.userChoice.catch(() => undefined); deferred = null; notify() },
  }
}
