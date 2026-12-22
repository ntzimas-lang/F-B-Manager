import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { ROLE_MODULES } from '../lib/plans'

const ROLE = { super_user: 'Super user', owner: 'Ιδιοκτήτης', store_manager: 'Διευθυντής καταστήματος', shift_manager: 'Υπεύθυνος βάρδιας', accounting: 'Λογιστήριο' }
const MOD = { dashboard: 'Πίνακας', stores: 'Καταστήματα', ingredients: 'Υλικά', inventory: 'Απόθεμα', receiving: 'Παραλαβές', stocktake: 'Απογραφή', orders: 'Παραγγελίες', recipes: 'Συνταγές', costing: 'Κοστολόγηση', sales: 'Πωλήσεις', reports: 'Αναφορές', staff: 'Προσωπικό' }
const APPS = [
  ['hub', 'My Business'],
  ['fb', 'F&B Manager'],
  ['events', 'Events'],
  ['barman', 'Gagarin'],
  ['mtg', 'MTG'],
  ['pnl', 'PNL'],
  ['access', 'Χρήστες'],
]
// Πρόσβαση ανά ρόλο, όπως ορίζεται στον κώδικα. 'link' = δεν υπάρχει κάρτα, ανοίγει μόνο αν ξέρει τον σύνδεσμο
function can(u, app) {
  const sup = u.is_platform_admin || u.role === 'super_user'
  const own = sup || u.role === 'owner'
  if (app === 'hub' || app === 'access') return sup ? 'yes' : 'no'
  if (app === 'fb') return 'yes'
  if (app === 'barman' || app === 'mtg') return own ? 'yes' : 'no'
  if (app === 'events') return sup ? 'own' : 'no'
  if (app === 'pnl') return sup ? 'yes' : 'link'
  return 'no'
}
const MARK = { own: ['Κάρτα + δικό login', '#16407a'], yes: ['Ναι', '#0a7a3d'], no: ['—', '#9a9a9a'], link: ['Μόνο με link', '#b36b00'] }

// Στιγμιότυπο 22/12/2026. Αυτές οι εφαρμογές έχουν δικά τους χρήστες σε ξεχωριστή βάση που δεν διαβάζεται από εδώ.
const EVENTS = [
  ['Admin', 1, 'Όλες οι ενότητες και όλα τα events'],
  ['Ταμείο', 6, 'Μόνο «Ταμείο Ψηφιακό», μόνο events που του έχουν ανατεθεί'],
  ['Barman', 0, 'Μόνο «Μπαρ Ψηφιακό», μόνο events που του έχουν ανατεθεί'],
  ['Πελάτης', 0, 'Μόνο «Πορτοφόλι» (εγγραφή και υπόλοιπο)'],
]
const EV_USERS = [
  ['ntzimas', 'Super User', 'Admin'],
  ['Nikos', 'ΤΖΙΜΑΣ ΝΙΚΟΛΑΟΣ (και 5 παλιότερες εγγραφές)', 'Ταμείο'],
]
const CASH = [
  ['ntzimas@gmail.com', 'Admin', 'Όλες οι ημέρες της εταιρείας Nuevo, με δικαιώματα διαχειριστή'],
  ['fotis.kodogiannopoulos@gmail.com', 'Χρήστης', 'Οι ίδιες ημέρες της εταιρείας Nuevo, χωρίς δικαιώματα διαχειριστή'],
]

const th = { textAlign: 'left', padding: '8px 10px', fontSize: 12, color: '#5b6b80', fontWeight: 700, borderBottom: '2px solid #c8d6ea', whiteSpace: 'nowrap' }
const td = { padding: '9px 10px', fontSize: 14, borderBottom: '1px solid #e3eaf4', verticalAlign: 'top' }
const box = { background: '#fff', border: '1px solid #c8d6ea', borderRadius: 16, padding: 18, marginBottom: 18, overflowX: 'auto' }
const h2 = { margin: '0 0 4px', fontSize: 18, color: '#16407a' }
const sub = { margin: '0 0 12px', fontSize: 13, color: '#5b6b80' }

const TABS = [
  ['all', 'Γενικά'],
  ['fb', 'F&B Manager'],
  ['fysiki', 'Events Φυσική'],
  ['psifiaki', 'Events Ψηφιακή'],
  ['barman', 'Gagarin'],
  ['mtg', 'MTG'],
  ['pnl', 'PNL'],
  ['cash', 'Χρηματορροή'],
]
const SEES = {
  barman: () => 'Μέτρημα ανά πόστο (5 πόστα), αλλαγή τιμών ανά μέρα, ιστορικό βραδιών',
  mtg: () => 'Μέτρηση ταμείου (χαρτονομίσματα, κέρματα, κάρτες), PDF και αντιγραφή κειμένου',
  pnl: () => 'Υπολογισμός P&L εστιατορίου με λειτουργικούς δείκτες',
  fysiki: () => 'Πίνακας Ελέγχου, Στοιχεία Εργαζομένων, Κλείσιμο Με/Χωρίς Μάρκες',
  fb: (u) => (ROLE_MODULES[u.role] ? ROLE_MODULES[u.role].map((m) => MOD[m] || m).join(', ') : 'Όλες οι ενότητες') + ({ store_manager: ' · μόνο το κατάστημά του', shift_manager: ' · μόνο το κατάστημά του, χωρίς κόστη και εξαγωγές', accounting: ' · μόνο ανάγνωση' }[u.role] || ''),
}
const pill = (on) => ({ padding: '8px 14px', borderRadius: 999, border: '1px solid ' + (on ? '#16407a' : '#c8d6ea'), background: on ? '#16407a' : '#fff', color: on ? '#fff' : '#16407a', fontWeight: 700, fontSize: 14, cursor: 'pointer', fontFamily: 'inherit' })

function Table({ cols, rows }) {
  return (
    <table style={{ borderCollapse: 'collapse', width: '100%' }}>
      <thead><tr>{cols.map((c) => <th key={c} style={th}>{c}</th>)}</tr></thead>
      <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} style={{ ...td, fontWeight: j === 0 ? 700 : 400 }}>{c}</td>)}</tr>)}</tbody>
    </table>
  )
}

export default function Access() {
  const { role, isPlatformAdmin, profile } = useAuth()
  const [rows, setRows] = useState(null)
  const [err, setErr] = useState('')
  const [tab, setTab] = useState('all')
  const sup = isPlatformAdmin || role === 'super_user'

  useEffect(() => {
    if (!sup) return
    supabase.from('profiles').select('email, role, is_platform_admin, stores(name), companies(name)').order('email')
      .then(({ data, error }) => { if (error) setErr(error.message); setRows(data || []) })
  }, [sup])

  if (!profile) return <div style={{ padding: 40, fontFamily: 'system-ui' }}>Φόρτωση...</div>
  if (!sup) return <Navigate to="/dashboard" replace />

  const roleTxt = (u) => (ROLE[u.role] || u.role) + (u.is_platform_admin ? ' · Platform admin' : '') + (u.stores?.name ? ` · ${u.stores.name}` : '')
  // Χρήστες του κοινού login για μία εφαρμογή
  const appUsers = (app, key) => (rows || []).map((u) => ({ u, c: can(u, app) })).filter((x) => x.c !== 'no')
    .map(({ u, c }) => [u.email, roleTxt(u), c === 'link' ? 'Μόνο με link' : 'Ναι', SEES[key](u)])
  const MAIN = ['Χρήστης', 'Ρόλος', 'Πρόσβαση', 'Τι βλέπει']
  const Wait = !rows ? <p>Φόρτωση…</p> : null

  let body
  if (tab === 'all') {
    body = (<>
      <div style={box}>
        <h2 style={h2}>Όλοι οι χρήστες, σε όλες τις εφαρμογές</h2>
        <p style={sub}>Ζωντανά από τη βάση. Ίδιοι χρήστες για My Business, F&B Manager, Gagarin, MTG, PNL.</p>
        {err && <p style={{ color: '#b00020' }}>{err}</p>}
        {Wait || (
          <table style={{ borderCollapse: 'collapse', width: '100%' }}>
            <thead><tr><th style={th}>Χρήστης</th><th style={th}>Ρόλος</th><th style={th}>Εταιρεία</th>{APPS.map(([k, n]) => <th key={k} style={th}>{n}</th>)}</tr></thead>
            <tbody>{rows.map((u) => (
              <tr key={u.email}>
                <td style={{ ...td, fontWeight: 700 }}>{u.email}</td>
                <td style={td}>{roleTxt(u)}</td>
                <td style={td}>{u.companies?.name || '—'}</td>
                {APPS.map(([k]) => { const m = MARK[can(u, k)]; return <td key={k} style={{ ...td, color: m[1], fontWeight: 700 }}>{m[0]}</td> })}
              </tr>
            ))}</tbody>
          </table>
        )}
        <p style={{ ...sub, margin: '10px 0 0' }}>«Κάρτα + δικό login»: ανοίγει από το μενού και μετά ζητά τη δική του σύνδεση, με τους χρήστες του Events. «Μόνο με link»: δεν έχει κάρτα αλλά ανοίγει αν ξέρει τον σύνδεσμο.</p>
      </div>
      <div style={box}>
        <h2 style={h2}>Χρήστες με δικό τους login</h2>
        <p style={sub}>Events και Ημερήσια Χρηματορροή έχουν ξεχωριστούς χρήστες. Στιγμιότυπο 22/12/2026.</p>
        <Table cols={['Εφαρμογή', 'Χρήστης', 'Ρόλος']} rows={[
          ...EV_USERS.map((e) => ['Events', e[0], e[2]]),
          ...CASH.map(([u, r]) => ['Χρηματορροή', u, r]),
        ]} />
      </div>
    </>)
  } else if (tab === 'fb') {
    body = (<>
      <div style={box}><h2 style={h2}>F&B Manager</h2><p style={sub}>Ποιος μπαίνει και τι ενότητες βλέπει, εφόσον το πακέτο της εταιρείας τις περιλαμβάνει.</p>{Wait || <Table cols={MAIN} rows={appUsers('fb', 'fb')} />}</div>
      <div style={box}><h2 style={h2}>Τι βλέπει κάθε ρόλος</h2><Table cols={['Ρόλος', 'Ενότητες', 'Περιορισμοί']} rows={Object.keys(ROLE).map((r) => [ROLE[r], ROLE_MODULES[r] ? ROLE_MODULES[r].map((m) => MOD[m] || m).join(', ') : 'Όλες', { super_user: 'Κανένας', owner: 'Κανένας', store_manager: 'Μόνο το κατάστημά του', shift_manager: 'Μόνο το κατάστημά του, χωρίς κόστη και εξαγωγές', accounting: 'Μόνο ανάγνωση' }[r]])} /></div>
    </>)
  } else if (tab === 'fysiki') {
    body = (<div style={box}><h2 style={h2}>Events Φυσική μάρκα</h2><p style={sub}>Το Events έχει δικό του login και δικούς του χρήστες, ξεχωριστά από τους υπόλοιπους. Στιγμιότυπο 22/12/2026. Ο χρήστης Admin βλέπει: Πίνακας Ελέγχου, Στοιχεία Εργαζομένων, Κλείσιμο Με/Χωρίς Μάρκες.</p><Table cols={['Χρήστης', 'Όνομα', 'Ρόλος', 'Τι βλέπει']} rows={[[EV_USERS[0][0], EV_USERS[0][1], 'Admin', 'Πίνακας Ελέγχου, Στοιχεία Εργαζομένων, Κλείσιμο Με/Χωρίς Μάρκες']]} /><p style={{ ...sub, margin: '10px 0 0' }}>Οι ρόλοι Ταμείο, Barman και Πελάτης δουλεύουν μόνο στην Ψηφιακή μάρκα.</p></div>)
  } else if (tab === 'psifiaki') {
    body = (<>
      <div style={box}><h2 style={h2}>Events Ψηφιακή μάρκα</h2><p style={sub}>Δικό της login και χρήστες. Στιγμιότυπο 22/12/2026.</p><Table cols={['Χρήστης', 'Όνομα', 'Ρόλος', 'Τι βλέπει']} rows={[
        [EV_USERS[0][0], EV_USERS[0][1], 'Admin', 'Events, Κλείσιμο (Ψηφιακό), Πορτοφόλι, Ταμείο Ψηφιακό, Μπαρ Ψηφιακό, Πελάτες'],
        [EV_USERS[1][0], EV_USERS[1][1], 'Ταμείο', 'Μόνο «Ταμείο Ψηφιακό», μόνο events που του έχουν ανατεθεί'],
      ]} /><p style={{ ...sub, margin: '10px 0 0' }}>Οι 6 εγγραφές «Ταμείο» έχουν το ίδιο username (Nikos): μάλλον διπλές δοκιμαστικές. Δεν υπάρχουν χρήστες Barman ή Πελάτη.</p></div>
      <div style={box}><h2 style={h2}>Τι βλέπει κάθε ρόλος</h2><Table cols={['Ρόλος', 'Χρήστες', 'Τι βλέπει']} rows={EVENTS} /></div>
    </>)
  } else if (tab === 'cash') {
    body = (<div style={box}><h2 style={h2}>Ημερήσια Χρηματορροή</h2><p style={sub}>Δικό της login, ανεξάρτητο από τα υπόλοιπα. Στιγμιότυπο 22/12/2026.</p><Table cols={['Χρήστης', 'Ρόλος', 'Τι βλέπει']} rows={CASH} /></div>)
  } else {
    const N = { barman: 'Gagarin', mtg: 'MTG', pnl: 'PNL' }[tab]
    body = (<div style={box}><h2 style={h2}>{N}</h2><p style={sub}>Ζωντανά από τη βάση.</p>{Wait || <Table cols={MAIN} rows={appUsers(tab, tab)} />}</div>)
  }

  return (
    <div style={{ minHeight: '100vh', background: '#eef3fa', fontFamily: 'Manrope, system-ui, sans-serif', color: '#1b2a3d' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '24px 16px 60px' }}>
        <Link to="/" style={{ color: '#16407a', fontWeight: 700, textDecoration: 'none' }}>← My Business</Link>
        <h1 style={{ margin: '14px 0 4px', fontSize: 28, color: '#16407a' }}>Χρήστες & Πρόσβαση</h1>
        <p style={{ margin: '0 0 16px', color: '#5b6b80' }}>Ποιος έχει πρόσβαση σε ποια εφαρμογή και τι βλέπει. Προβολή μόνο, δεν αλλάζει τίποτα από εδώ.</p>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 18 }}>
          {TABS.map(([k, n]) => <button key={k} style={pill(tab === k)} onClick={() => setTab(k)}>{n}</button>)}
        </div>
        {body}
      </div>
    </div>
  )
}
