import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { statsApi } from '../../services/api'

export default function AdminDashboard() {
  const { user }   = useAuth()
  const navigate   = useNavigate()
  const [stats, setStats] = useState(null)

  useEffect(() => {
    statsApi.get().then(setStats).catch(() => {})
  }, [])

  const cards = [
    { label:'Projects',     val: stats?.projects,      path:'/admin/projects',     color:'var(--ac)' },
    { label:'Rooms',        val: stats?.rooms,          path:'/admin/rooms',        color:'#2563EB'   },
    { label:'Testimonials', val: stats?.testimonials,   path:'/admin/testimonials', color:'#059669'   },
    { label:'FAQ Items',    val: stats?.faq_items,      path:'/admin/content',      color:'#D97706'   },
    { label:'Process Steps',val: stats?.process_steps,  path:'/admin/content',      color:'#7C3AED'   },
  ]

  const quickLinks = [
    { label:'Add New Project',    path:'/admin/projects',      desc:'Upload photos + details' },
    { label:'Edit Testimonials',  path:'/admin/testimonials',  desc:'Add or update client stories' },
    { label:'Update FAQ',         path:'/admin/content',       desc:'Edit process steps & FAQ' },
    { label:'Site Settings',      path:'/admin/settings',      desc:'Phone, email, social links' },
  ]

  return (
    <div style={{ padding:'clamp(24px,4vw,40px)', background:'var(--bg)', minHeight:'100vh' }}>
      <div style={{ marginBottom:32 }}>
        <h1 style={{ fontFamily:'"Cormorant Garamond",serif', fontSize:'clamp(1.8rem,3vw,2.4rem)', fontWeight:400 }}>
          Welcome back, {user?.name?.split(' ')[0] || 'Admin'}
        </h1>
        <p style={{ color:'var(--lt)', fontSize:'.88rem', marginTop:4 }}>
          Manage your Arav Interiors website content from here.
        </p>
      </div>

      {/* Stats */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(160px,1fr))', gap:16, marginBottom:40 }}>
        {cards.map(({ label, val, path, color }) => (
          <div key={label} onClick={() => navigate(path)}
            style={{ background:'var(--sf)', border:'1px solid var(--sf2)', borderRadius:8, padding:'20px 24px', cursor:'pointer', transition:'transform .15s,box-shadow .15s', borderTop:`3px solid ${color}` }}
            onMouseOver={e=>{ e.currentTarget.style.transform='translateY(-2px)'; e.currentTarget.style.boxShadow='0 8px 24px rgba(0,0,0,.08)' }}
            onMouseOut={e=>{ e.currentTarget.style.transform='none'; e.currentTarget.style.boxShadow='none' }}>
            <div style={{ fontFamily:'"Cormorant Garamond",serif', fontSize:'2.4rem', fontWeight:500, color:'var(--dk)', lineHeight:1 }}>
              {val ?? '—'}
            </div>
            <div style={{ fontSize:'.8rem', color:'var(--lt)', marginTop:6 }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Quick links */}
      <h2 style={{ fontFamily:'"Cormorant Garamond",serif', fontSize:'1.4rem', fontWeight:500, marginBottom:16 }}>Quick Actions</h2>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(220px,1fr))', gap:14 }}>
        {quickLinks.map(({ label, path, desc }) => (
          <button key={label} onClick={() => navigate(path)}
            style={{ background:'var(--sf)', border:'1px solid var(--sf2)', borderRadius:6, padding:'18px 20px', textAlign:'left', cursor:'pointer', transition:'all .15s' }}
            onMouseOver={e=>{ e.currentTarget.style.borderColor='var(--ac)'; e.currentTarget.style.background='var(--sf2)' }}
            onMouseOut={e=>{ e.currentTarget.style.borderColor='var(--sf2)'; e.currentTarget.style.background='var(--sf)' }}>
            <div style={{ fontSize:'.9rem', fontWeight:500, color:'var(--dk)', marginBottom:4 }}>{label}</div>
            <div style={{ fontSize:'.78rem', color:'var(--lt)' }}>{desc}</div>
          </button>
        ))}
      </div>
    </div>
  )
}
