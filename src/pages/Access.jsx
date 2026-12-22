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
  if (app === 'events' || app === 'pnl') return sup ? 'yes' : 'link'
  return 'no'
}
const MARK = { yes: ['Ναι', '#0a7a3d'], no: ['—', '#9a9a9a'], link: ['Μόνο με link', '#b36b00'] }

// Στιγμιότυπο 22/12/2026. Αυτές οι εφαρμογές έχουν δικά τους χρήστες σε ξεχωριστή βάση που δεν διαβάζεται από εδώ.
const EVENTS = [
  ['Admin', 1, 'Όλες οι ενότητες και όλα τα events'],
  ['Ταμείο', 6, 'Μόνο «Ταμείο Ψηφιακό», μόνο events που του έχουν ανατεθεί'],
  ['Barman', 0, 'Μόνο «Μπαρ Ψηφιακό», μόνο events που του έχουν ανατεθεί'],
  ['Πελάτης', 0, 'Μόνο «Πορτοφόλι» (εγγραφή και υπόλοιπο)'],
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

export default function Access() {
  const { role, isPlatformAdmin, profile } = useAuth()
  const [rows, setRows] = useState(null)
  const [err, setErr] = useState('')
  const sup = isPlatformAdmin || role === 'super_user'

  useEffect(() => {
    if (!sup) return
    supabase.from('profiles').select('email, role, is_platform_admin, stores(name), companies(name)').order('email')
      .then(({ data, error }) => { if (error) setErr(error.message); setRows(data || []) })
  }, [sup])

  if (!profile) return <div style={{ padding: 40, fontFamily: 'system-ui' }}>Φόρτωση...</div>
  if (!sup) return <Navigate to="/dashboard" replace />

  return (
    <div style={{ minHeight: '100vh', background: '#eef3fa', fontFamily: 'Manrope, system-ui, sans-serif', color: '#1b2a3d' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '24px 16px 60px' }}>
        <Link to="/" style={{ color: '#16407a', fontWeight: 700, textDecoration: 'none' }}>← My Business</Link>
        <h1 style={{ margin: '14px 0 4px', fontSize: 28, color: '#16407a' }}>Χρήστες & Πρόσβαση</h1>
        <p style={{ margin: '0 0 20px', color: '#5b6b80' }}>Ποιος έχει πρόσβαση σε ποια εφαρμογή και τι βλέπει. Προβολή μόνο, δεν αλλάζει τίποτα από εδώ.</p>

        <div style={box}>
          <h2 style={h2}>My Business, F&B Manager, Gagarin, MTG, PNL</h2>
          <p style={sub}>Ζωντανά από τη βάση. Ίδιοι χρήστες για όλες αυτές τις εφαρμογές.</p>
          {err && <p style={{ color: '#b00020' }}>{err}</p>}
          {!rows ? <p>Φόρτωση…</p> : (
            <table style={{ borderCollapse: 'collapse', width: '100%' }}>
              <thead><tr><th style={th}>Χρήστης</th><th style={th}>Ρόλος</th><th style={th}>Εταιρεία</th>{APPS.map(([k, n]) => <th key={k} style={th}>{n}</th>)}</tr></thead>
              <tbody>{rows.map((u) => (
                <tr key={u.email}>
                  <td style={{ ...td, fontWeight: 700 }}>{u.email}</td>
                  <td style={td}>{ROLE[u.role] || u.role}{u.is_platform_admin ? ' · Platform admin' : ''}{u.stores?.name ? ` · ${u.stores.name}` : ''}</td>
                  <td style={td}>{u.companies?.name || '—'}</td>
                  {APPS.map(([k]) => { const m = MARK[can(u, k)]; return <td key={k} style={{ ...td, color: m[1], fontWeight: 700 }}>{m[0]}</td> })}
                </tr>
              ))}</tbody>
            </table>
          )}
          <p style={{ ...sub, margin: '10px 0 0' }}>«Μόνο με link»: δεν έχει κάρτα στο μενού του, αλλά ανοίγει αν ξέρει τον σύνδεσμο (Events, PNL).</p>
        </div>

        <div style={box}>
          <h2 style={h2}>Τι βλέπει ο καθένας στο F&B Manager</h2>
          <p style={sub}>Ανά ρόλο, εφόσον το πακέτο της εταιρείας περιλαμβάνει την ενότητα.</p>
          <table style={{ borderCollapse: 'collapse', width: '100%' }}>
            <thead><tr><th style={th}>Ρόλος</th><th style={th}>Ενότητες</th><th style={th}>Περιορισμοί</th></tr></thead>
            <tbody>{Object.keys(ROLE).map((r) => (
              <tr key={r}>
                <td style={{ ...td, fontWeight: 700 }}>{ROLE[r]}</td>
                <td style={td}>{ROLE_MODULES[r] ? ROLE_MODULES[r].map((m) => MOD[m] || m).join(', ') : 'Όλες'}</td>
                <td style={td}>{{ super_user: 'Κανένας', owner: 'Κανένας', store_manager: 'Μόνο το κατάστημά του', shift_manager: 'Μόνο το κατάστημά του, χωρίς κόστη και εξαγωγές', accounting: 'Μόνο ανάγνωση' }[r]}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>

        <div style={box}>
          <h2 style={h2}>Events (Φυσική και Ψηφιακή μάρκα)</h2>
          <p style={sub}>Δικοί του χρήστες και σύνδεση, ξεχωριστά από τα παραπάνω. Στιγμιότυπο 22/12/2026.</p>
          <table style={{ borderCollapse: 'collapse', width: '100%' }}>
            <thead><tr><th style={th}>Ρόλος</th><th style={th}>Χρήστες</th><th style={th}>Τι βλέπει</th></tr></thead>
            <tbody>{EVENTS.map(([r, n, d]) => <tr key={r}><td style={{ ...td, fontWeight: 700 }}>{r}</td><td style={td}>{n}</td><td style={td}>{d}</td></tr>)}</tbody>
          </table>
          <p style={{ ...sub, margin: '10px 0 0' }}>Οι 6 χρήστες «Ταμείο» έχουν το ίδιο username (Nikos): μάλλον διπλές δοκιμαστικές εγγραφές.</p>
        </div>

        <div style={box}>
          <h2 style={h2}>Ημερήσια Χρηματορροή</h2>
          <p style={sub}>Δικοί της χρήστες, ανεξάρτητα από όλα τα άλλα. Στιγμιότυπο 22/12/2026.</p>
          <table style={{ borderCollapse: 'collapse', width: '100%' }}>
            <thead><tr><th style={th}>Χρήστης</th><th style={th}>Ρόλος</th><th style={th}>Τι βλέπει</th></tr></thead>
            <tbody>{CASH.map(([u, r, d]) => <tr key={u}><td style={{ ...td, fontWeight: 700 }}>{u}</td><td style={td}>{r}</td><td style={td}>{d}</td></tr>)}</tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
