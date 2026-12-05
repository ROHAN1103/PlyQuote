import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

const NAV = [
  { label:'Dashboard',    path:'/admin',               icon:'▣' },
  { label:'Projects',     path:'/admin/projects',      icon:'◧' },
  { label:'Rooms',        path:'/admin/rooms',         icon:'⬡' },
  { label:'Testimonials', path:'/admin/testimonials',  icon:'◎' },
  { label:'Content',      path:'/admin/content',       icon:'☰' },
  { label:'Settings',     path:'/admin/settings',      icon:'⚙' },
]

export default function AdminLayout() {
  const { user, logout } = useAuth()
  const navigate         = useNavigate()
  const doLogout = () => { logout(); navigate('/login') }

  return (
    <div style={{ display:'flex', minHeight:'100vh', background:'var(--bg)' }}>
      {/* Sidebar */}
      <aside style={{ width:220, background:'var(--footer)', flexShrink:0, display:'flex', flexDirection:'column', position:'sticky', top:0, height:'100vh' }}>
        <div style={{ padding:'24px 20px 20px', borderBottom:'1px solid rgba(255,255,255,.07)' }}>
          <div style={{ fontFamily:'"Cormorant Garamond",serif', fontSize:'1.5rem', fontWeight:600, color:'#F0EBE3', letterSpacing:'-.02em' }}>Arav</div>
          <div style={{ fontSize:'.62rem', letterSpacing:'.14em', color:'var(--acl)', marginTop:2 }}>ADMIN PANEL</div>
        </div>

        <nav style={{ flex:1, padding:'10px 0', overflowY:'auto' }}>
          {NAV.map(({ label, path, icon }) => (
            <NavLink key={path} to={path} end={path === '/admin'}
              style={({ isActive }) => ({
                display:'flex', alignItems:'center', gap:10, padding:'10px 20px',
                color: isActive ? 'white' : 'rgba(240,235,227,.45)',
                background: isActive ? 'rgba(139,115,85,.22)' : 'transparent',
                borderLeft: `3px solid ${isActive ? 'var(--acl)' : 'transparent'}`,
                textDecoration:'none', fontSize:'.85rem', transition:'all .15s',
              })}>
              <span style={{ fontSize:'1rem', flexShrink:0, opacity:.8 }}>{icon}</span>
              {label}
            </NavLink>
          ))}
        </nav>

        <div style={{ padding:'16px 20px', borderTop:'1px solid rgba(255,255,255,.07)' }}>
          <div style={{ color:'rgba(240,235,227,.5)', fontSize:'.74rem', marginBottom:10, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{user?.name || user?.email}</div>
          <button onClick={doLogout} style={{ width:'100%', padding:'8px', background:'rgba(255,255,255,.07)', border:'1px solid rgba(255,255,255,.1)', borderRadius:4, color:'rgba(240,235,227,.65)', fontSize:'.8rem', cursor:'pointer', transition:'background .15s' }}
            onMouseOver={e=>e.currentTarget.style.background='rgba(255,255,255,.12)'}
            onMouseOut={e=>e.currentTarget.style.background='rgba(255,255,255,.07)'}>
            Sign Out
          </button>
          <a href="/" target="_blank" style={{ display:'block', textAlign:'center', marginTop:8, fontSize:'.72rem', color:'rgba(240,235,227,.3)', textDecoration:'none' }}>← View site</a>
        </div>
      </aside>

      {/* Main */}
      <main style={{ flex:1, overflow:'auto', minHeight:'100vh' }}>
        <Outlet />
      </main>
    </div>
  )
}
