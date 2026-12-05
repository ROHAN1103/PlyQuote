import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

export default function AdminLogin() {
  const { login }     = useAuth()
  const navigate      = useNavigate()
  const [email, setEmail]     = useState('')
  const [password, setPassword] = useState('')
  const [error, setError]     = useState('')
  const [loading, setLoading] = useState(false)

  const inp = { width:'100%', padding:'12px 14px', border:'1.5px solid var(--sf2)', borderRadius:3, fontSize:'.9rem', background:'var(--bg)', color:'var(--dk)', outline:'none', transition:'border-color .2s' }

  const handleSubmit = async e => {
    e.preventDefault(); setError(''); setLoading(true)
    try {
      await login(email, password)
      navigate('/admin')
    } catch (err) {
      setError('Invalid email or password. Please try again.')
    } finally { setLoading(false) }
  }

  return (
    <div style={{ minHeight:'100vh', background:'var(--sf)', display:'flex', alignItems:'center', justifyContent:'center', padding:24 }}>
      <div style={{ background:'var(--bg)', borderRadius:8, padding:'48px 40px', width:'100%', maxWidth:420, border:'1px solid var(--sf2)', boxShadow:'0 20px 60px rgba(0,0,0,.08)' }}>
        {/* Logo */}
        <div style={{ textAlign:'center', marginBottom:36 }}>
          <div style={{ fontFamily:'"Cormorant Garamond",serif', fontSize:'2rem', fontWeight:600, letterSpacing:'-.025em', color:'var(--dk)' }}>Arav</div>
          <div style={{ fontSize:'.7rem', letterSpacing:'.14em', color:'var(--ac)', textTransform:'uppercase', marginTop:2 }}>Admin Panel</div>
        </div>

        <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:16 }}>
          <div>
            <label style={{ display:'block', fontSize:'.75rem', fontWeight:500, color:'var(--md)', marginBottom:6, letterSpacing:'.04em' }}>EMAIL</label>
            <input type="email" value={email} onChange={e=>setEmail(e.target.value)} required placeholder="admin@aravinteriors.com"
              style={inp} onFocus={e=>e.target.style.borderColor='var(--ac)'} onBlur={e=>e.target.style.borderColor='var(--sf2)'}/>
          </div>
          <div>
            <label style={{ display:'block', fontSize:'.75rem', fontWeight:500, color:'var(--md)', marginBottom:6, letterSpacing:'.04em' }}>PASSWORD</label>
            <input type="password" value={password} onChange={e=>setPassword(e.target.value)} required placeholder="••••••••"
              style={inp} onFocus={e=>e.target.style.borderColor='var(--ac)'} onBlur={e=>e.target.style.borderColor='var(--sf2)'}/>
          </div>

          {error && <div style={{ background:'#FEE2E2', color:'#991B1B', padding:'10px 14px', borderRadius:4, fontSize:'.83rem' }}>{error}</div>}

          <button type="submit" disabled={loading}
            style={{ padding:'13px', background: loading ? 'var(--lt)' : 'var(--ac)', color:'white', border:'none', borderRadius:2, fontSize:'.9rem', fontWeight:500, cursor: loading ? 'not-allowed' : 'pointer', transition:'background .2s', marginTop:4 }}>
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>

        <p style={{ textAlign:'center', marginTop:20, fontSize:'.78rem', color:'var(--lt)' }}>
          Viewer site → <a href="/" style={{ color:'var(--ac)', textDecoration:'none' }}>aravinteriors.com</a>
        </p>
      </div>
    </div>
  )
}
