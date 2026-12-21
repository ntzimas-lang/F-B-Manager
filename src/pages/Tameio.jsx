import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

// Παράδοση ταμείου: αυτόνομη εφαρμογή, δικός της πίνακας cash_handovers (ανά εταιρεία)
const toApp = r => ({
  id: r.id, ts: new Date(r.created_at).getTime(),
  date: new Date(r.day + 'T12:00:00').toLocaleDateString('el-GR'), time: r.time_label || '',
  pagio: Number(r.pagio), n: r.notes || {}, la: r.loose || {}, r: r.rolls || {}, cards: r.cards || [],
  totals: { N: Number(r.total_paper), C: Number(r.total_coins), M: Number(r.total_cash), K: Number(r.total_cards), A: Number(r.total_all), X: Number(r.cash_net) },
})

export default function Tameio() {
  const { role, isPlatformAdmin, profile } = useAuth()
  const [html, setHtml] = useState(null)
  const canHub = isPlatformAdmin || role === 'super_user'
  const allowed = canHub || role === 'owner'

  useEffect(() => {
    window.__tameioBridge = {
      async list() {
        const { data, error } = await supabase.from('cash_handovers').select('*').order('day', { ascending: false }).order('created_at', { ascending: false }).limit(200)
        if (error) throw error
        return (data || []).map(toApp)
      },
      async save(id, rec) {
        const row = {
          day: rec.day, time_label: rec.time, pagio: rec.pagio, notes: rec.n, loose: rec.la, rolls: rec.r, cards: rec.cards,
          total_paper: rec.totals.N, total_coins: rec.totals.C, total_cash: rec.totals.M, total_cards: rec.totals.K,
          total_all: rec.totals.A, cash_net: rec.totals.X, updated_at: new Date().toISOString(),
        }
        if (id) {
          const { error } = await supabase.from('cash_handovers').update(row).eq('id', id)
          if (error) throw error
          return id
        }
        const { data, error } = await supabase.from('cash_handovers').insert({ ...row, company_id: profile.company_id }).select('id').single()
        if (error) throw error
        return data.id
      },
      async del(id) {
        const { error } = await supabase.from('cash_handovers').delete().eq('id', id)
        if (error) throw error
      },
    }
    return () => { delete window.__tameioBridge }
  }, [profile?.company_id])

  useEffect(() => { if (allowed) import('../apps/tameio.html?raw').then(m => setHtml(m.default)) }, [allowed])

  if (!profile) return <div style={{ padding: 40, fontFamily: 'system-ui' }}>Φόρτωση...</div>
  if (!allowed) return <Navigate to="/dashboard" replace />
  return (
    <div className="embed">
      {canHub && <div className="embed-bar"><Link to="/">← My Business</Link></div>}
      {html ? <iframe key={profile.company_id} srcDoc={html} title="Παράδοση ταμείου" allow="clipboard-write; fullscreen" /> : <div className="hub"><p>Φόρτωση…</p></div>}
    </div>
  )
}
