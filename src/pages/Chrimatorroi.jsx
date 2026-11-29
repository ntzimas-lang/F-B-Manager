import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

// Ημερήσια Χρηματορροή: αυτόνομη εφαρμογή, δικός της πίνακας cash_days (ανά εταιρεία)
export default function Chrimatorroi() {
  const { role, isPlatformAdmin, profile } = useAuth()
  const [html, setHtml] = useState(null)
  const canHub = isPlatformAdmin || role === 'super_user'
  const allowed = canHub || role === 'owner'

  useEffect(() => {
    window.__cashBridge = {
      async list() {
        const { data, error } = await supabase.from('cash_days').select('day, data').order('day')
        if (error) throw error
        return (data || []).map(r => ({ id: r.day, data: r.data }))
      },
      async set(id, obj) {
        const { error } = await supabase.from('cash_days').upsert({ company_id: profile.company_id, day: id, data: obj, updated_at: new Date().toISOString() }, { onConflict: 'company_id,day' })
        if (error) throw error
      },
      async del(id) {
        const { error } = await supabase.from('cash_days').delete().eq('day', id)
        if (error) throw error
      },
    }
    return () => { delete window.__cashBridge }
  }, [profile?.company_id])

  useEffect(() => { if (allowed) import('../apps/chrimatorroi.html?raw').then(m => setHtml(m.default)) }, [allowed])

  if (!profile) return <div style={{ padding: 40, fontFamily: 'system-ui' }}>Φόρτωση...</div>
  if (!allowed) return <Navigate to="/dashboard" replace />
  return (
    <div className="embed">
      {html ? <iframe key={profile.company_id} srcDoc={html} title="Ημερήσια Χρηματορροή" allow="clipboard-write; fullscreen" /> : <div className="hub"><p>Φόρτωση…</p></div>}
      {canHub && <Link to="/" className="hub-pill">← My Business</Link>}
    </div>
  )
}
