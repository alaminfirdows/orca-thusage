import type { OrcaWorkerApi } from 'orca/worker'
import { readFileSync } from 'node:fs'
import { homedir } from 'node:os'

const URL_ = 'https://tokenharbor.ai/api/cli/free-tier'
const EVERY_MS = 60_000

// Key lives in ~/.zshrc (export TOKENHARBOR_API_KEY=...). Read at each poll; never stored here.
function apiKey(): string | null {
  if (process.env.TOKENHARBOR_API_KEY) return process.env.TOKENHARBOR_API_KEY
  try {
    const m = readFileSync(`${homedir()}/.zshrc`, 'utf8').match(
      /^\s*export\s+TOKENHARBOR_API_KEY=["']?([^"'\s]+)/m
    )
    return m ? m[1] : null
  } catch {
    return null
  }
}

function rel(iso: string): string {
  const t = Date.parse(iso)
  if (Number.isNaN(t)) return '-'
  const d = Math.floor((t - Date.now()) / 1000)
  const a = Math.abs(d)
  const s =
    a >= 86400 ? `${Math.floor(a / 86400)}d ${Math.floor((a % 86400) / 3600)}h`
    : a >= 3600 ? `${Math.floor(a / 3600)}h ${Math.floor((a % 3600) / 60)}m`
    : `${Math.floor(a / 60)}m`
  return d >= 0 ? `in ${s}` : `${s} ago`
}

export default function activate(orca: OrcaWorkerApi): void {
  const set = (p: { text?: string; tone?: 'neutral' | 'success' | 'warning' | 'danger'; tooltip?: string }) =>
    orca.host.call('statusBar.update', { id: 'usage', ...p }).catch(() => {})

  async function poll() {
    const key = apiKey()
    if (!key) return set({ text: '⚓ no key', tone: 'warning', tooltip: 'TOKENHARBOR_API_KEY not found in ~/.zshrc' })
    try {
      const r = await fetch(URL_, { headers: { Authorization: `Bearer ${key}` } })
      if (!r.ok) return set({ text: `⚓ api ${r.status}`, tone: 'warning', tooltip: `tokenharbor API returned HTTP ${r.status}; retrying every 60s` })
      const j: any = await r.json()
      const used = j.plan_used_pct ?? 0
      const reset = j.reset_at ? rel(j.reset_at) : '-'
      const name = j.plan_name ?? 'no pass'
      await set({
        text: `⚓ ${used}% · resets ${reset}`,
        tone: j.plan_exhausted ? 'danger' : used >= 80 ? 'warning' : 'success',
        tooltip: `${name}: ${used}% used, ${100 - used}% left${j.plan_exhausted ? ' | EXHAUSTED' : ''} | resets ${reset}`
      })
    } catch (e) {
      console.error("thusage", e); await set({ text: "⚓ error", tone: "danger", tooltip: String(e) })
    }
  }

  orca.commands.register('refresh', async () => { await set({ text: '⚓ …' }); await poll(); return 'refreshed' })
  void poll()
  setInterval(poll, EVERY_MS)
}
