import { useEffect, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Users, UtensilsCrossed, ClipboardList, Receipt, ChartColumn, CalendarDays, Calculator, Banknote, Wine, Wallet, LayoutGrid } from 'lucide-react'
const ICONS = { Users, Wallet, Wine, Banknote, UtensilsCrossed, ClipboardList, Receipt, ChartColumn, CalendarDays, Calculator }
import { BUSINESS_APPS } from '../lib/businessApps'

export default function MyBusiness() {
  const { session, signOut, role, isPlatformAdmin, profile } = useAuth()
  if (!profile) return <div style={{ padding: 40, fontFamily: 'system-ui' }}>Φόρτωση...</div>
  if (!(isPlatformAdmin || role === 'super_user')) return <Navigate to="/dashboard" replace />
  return (
    <div className="hub">
      <div className="hub-inner">
        <h1>My Business</h1>
        <p className="hub-sub">Οι εφαρμογές της δουλειάς μου σε ένα μέρος</p>
        <style>{'.hub-dark{background:#1b2127 !important;border-color:#c99700 !important;color:#fff !important}.hub-dark h2{color:#fff !important}.hub-dark p{color:#c9d1d8 !important}.hub-dark .hub-ico{color:#ffd84a !important}.hub-blue{background:#16407a !important;border-color:#7fb2ff !important;color:#fff !important}.hub-blue h2{color:#fff !important}.hub-blue p{color:#cfe1fb !important}.hub-blue .hub-ico{color:#9cc6ff !important}'}</style>
        <div className="hub-grid" style={{ alignItems: "stretch" }}>
          {(() => { const SMALL = { minHeight: 0, zoom: 0.55 }; const card = (a, small, pos) => {
            const body = (<><div className="hub-ico">{(() => { const I = ICONS[a.icon] || LayoutGrid; return <I size={34} strokeWidth={1.5} /> })()}</div><h2>{a.title}</h2><p>{a.desc}</p>{!a.to && !a.url && <span className="hub-soon">Σύντομα</span>}</>)
            if (a.to) return <Link key={a.id} to={a.to} className={`hub-card${a.id === 'chrimatorroi' ? ' hub-dark' : a.id === 'access' ? ' hub-blue' : ''}`} style={small ? SMALL : pos}>{body}</Link>
            if (a.url && a.external) return <a key={a.id} href={a.url} target="_blank" rel="noreferrer" className={`hub-card${a.id === 'chrimatorroi' ? ' hub-dark' : a.id === 'access' ? ' hub-blue' : ''}`} style={small ? SMALL : pos}>{body}</a>
            if (a.url) return <Link key={a.id} to={`/app/${a.id}`} className={`hub-card${a.id === 'chrimatorroi' ? ' hub-dark' : a.id === 'access' ? ' hub-blue' : ''}`} style={small ? SMALL : pos}>{body}</Link>
            return <div key={a.id} className={`hub-card off${a.id === 'chrimatorroi' ? ' hub-dark' : a.id === 'access' ? ' hub-blue' : ''}`} style={small ? SMALL : pos}>{body}</div>
          }
          const find = (id) => BUSINESS_APPS.find((x) => x.id === id)
          const wide = typeof window !== 'undefined' && window.innerWidth >= 1000
          if (wide) {
            // Σταθερή διάταξη: 3 στήλες × 2 ίσιες σειρές + μικρή κάρτα δεξιά
            const POS = { fb: [1, 1], pnl: [1, 2], 'events-fysiki': [2, 1], 'events-psifiaki': [2, 2], barman: [3, 1], paradosi: [3, 2] }
            const out = BUSINESS_APPS.filter((x) => POS[x.id]).map((a) => card(a, false, { gridColumn: POS[a.id][0], gridRow: POS[a.id][1] }))
            const cash = find('chrimatorroi')
            if (cash) out.push(card(cash, false, { gridColumn: 4, gridRow: 1 }))
            const acc = find('access')
            if (acc) out.push(card(acc, false, { gridColumn: 4, gridRow: 2 }))
            BUSINESS_APPS.filter((x) => !POS[x.id] && x.id !== 'chrimatorroi' && x.id !== 'access').forEach((a) => out.push(card(a, false, { gridRow: 3 })))
            return out
          }
          const out = BUSINESS_APPS.map((a) => card(a))
          return out })()}
        </div>
        <div className="hub-foot">{session?.user?.email} · <button onClick={signOut}>Αποσύνδεση</button></div>
      </div>
    </div>
  )
}

export function EmbeddedApp() {
  const { id } = useParams()
  const { role, isPlatformAdmin, profile } = useAuth()
  if (!profile) return <div style={{ padding: 40, fontFamily: 'system-ui' }}>Φόρτωση...</div>
  if (!(isPlatformAdmin || role === 'super_user')) return <Navigate to="/dashboard" replace />
  const app = BUSINESS_APPS.find((a) => a.id === id)
  if (!app?.url) return <div className="hub"><Link to="/">← My Business</Link></div>
  return (
    <div className="embed">
      <iframe src={app.url} title={app.title} allow="camera; clipboard-write; fullscreen" />
      <Link to="/" className="hub-pill">← My Business</Link>
    </div>
  )
}

// Κέλυφος για τις ανεξάρτητες εφαρμογές του My Business (εκτός F&B Manager)
export function AppShell({ title, children }) {
  return (
    <div className="shell">
      <div className="shell-in">
        <h1 style={{ marginBottom: 14 }}>{title}</h1>
        {children}
      </div>
      <Link to="/" className="hub-pill">← My Business</Link>
    </div>
  )
}

// Το Events (αυτόνομη εφαρμογή με δική της σύνδεση) φορτώνεται μόνο μετά τη σύνδεση στο My Business, χωρίς δημόσιο αρχείο
const EV_HIDE = {
  physical: '#side-nav-dm-events,#sidebar-group-digital,#side-nav-dm-signup,#side-nav-dm-tameio,#side-nav-dm-bar,#side-nav-dm-customers,#side-nav-dm-users,#side-nav-tameio3',
  digital: '#side-nav-dashboard,#side-nav-staff,#side-nav-tameio,#side-nav-tameio2',
}
// Στην ψηφιακή, μετά τη σύνδεση ανοίγει το Events αντί για τον Πίνακα Ελέγχου
const EV_START = "<script>(function(){var gl=document.getElementById('sidebar-group-physical');if(gl)gl.textContent='Κλείσιμο Ταμείου';var w=document.getElementById('dm-app-wrap');if(!w)return;var done=false;function go(){if(done)return;if(getComputedStyle(w).display!=='none'){var b=document.getElementById('side-nav-dm-events');if(b){done=true;b.click()}}}new MutationObserver(go).observe(w,{attributes:true,attributeFilter:['style','class']});go()})()</script>"
// Στη φυσική δεν εμφανίζονται στοιχεία της ψηφιακής (ούτε στον Πίνακα Ελέγχου)
const evPatch = (html, mode) => {
  if (mode === 'physical') return html.replace('statsHTML + eventsTableHTML + dmStatsHTML;', 'statsHTML + eventsTableHTML;')
  // Ψηφιακή: η αναφορά ταμείων ανά Event δείχνει μόνο το ψηφιακό κλείσιμο
  return html
    .replace(/\(typeof EVENTS!=='undefined' \? EVENTS : \[\]\)\.forEach\(rec=>\{[^\n]*\n/, '')
    .replace(/\(typeof EVENTS2!=='undefined' \? EVENTS2 : \[\]\)\.forEach\(rec=>\{[^\n]*\n/, '')
}
const EV_TITLE = { physical: 'Events Φυσική μάρκα', digital: 'Events Ψηφιακή μάρκα' }

export function EventsApp({ mode }) {
  const { role, isPlatformAdmin, profile } = useAuth()
  const [html, setHtml] = useState(null)
  const canHub = isPlatformAdmin || role === 'super_user'
  const allowed = canHub
  useEffect(() => { if (allowed) import('../apps/events.html?raw').then((m) => setHtml(EV_HIDE[mode] ? evPatch(m.default, mode).replace('</head>', `<style>${EV_HIDE[mode]}{display:none !important}${mode === 'physical' ? ' .field:has(#f-dm-event),.field:has(#f2-dm-event){display:none !important}' : ''}</style></head>`).replace('</body>', (mode === 'digital' ? EV_START : '') + '</body>') : m.default)) }, [allowed, mode])
  if (!profile) return <div style={{ padding: 40, fontFamily: 'system-ui' }}>Φόρτωση...</div>
  if (!allowed) return <Navigate to="/dashboard" replace />
  return (
    <div className="embed">
      {html ? <iframe srcDoc={html} title={EV_TITLE[mode] || 'Events'} allow="camera; clipboard-write; fullscreen" /> : <div className="hub"><p>Φόρτωση…</p></div>}
      {canHub && <Link to="/" className="hub-pill">← My Business</Link>}
    </div>
  )
}
