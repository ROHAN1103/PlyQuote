import { useNavigate } from 'react-router-dom'
import { useSettings, waHref } from '../context/SettingsContext'
import { WAIconSm, InstagramIcon, FacebookIcon } from './Icons'
import { FOOTER_COLS } from '../data/content'

const lnkStyle = {
  background:'none', border:'none', cursor:'pointer',
  textAlign:'left', color:'rgba(240,235,227,.45)',
  fontSize:'.8rem', transition:'color .2s', padding:0,
  display:'block', width:'100%',
}

export default function Footer() {
  const navigate = useNavigate()
  const s        = useSettings()
  const go = p  => { navigate(p); window.scrollTo(0, 0) }

  return (
    <footer style={{ background:'var(--footer)', padding:'clamp(36px,6vw,56px) clamp(16px,5vw,60px) 24px', color:'rgba(240,235,227,.55)' }}>
      <div style={{ maxWidth:1200, margin:'0 auto' }}>

        {/* ── Main grid ── */}
        <div className="ft-g" style={{ display:'grid', gridTemplateColumns:'2fr 1fr 1fr 1fr', gap:40, marginBottom:36 }}>

          {/* Brand col — spans full width on mobile via .ft-brand */}
          <div className="ft-brand">
            <button onClick={() => go('/')} style={{ background:'none', border:'none', cursor:'pointer', display:'flex', alignItems:'baseline', gap:8, marginBottom:12, padding:0 }}>
              <span className="serif" style={{ fontSize:'1.6rem', fontWeight:600, color:'#F0EBE3', letterSpacing:'-.025em' }}>Arav</span>
              <span style={{ fontSize:'.65rem', letterSpacing:'.13em', color:'var(--acl)', textTransform:'uppercase' }}>Interiors</span>
            </button>
            <p style={{ fontSize:'.81rem', lineHeight:1.7, maxWidth:260, marginBottom:16, fontWeight:300 }}>
              Thoughtfully designed homes, delivered end-to-end, across Bangalore.
            </p>
            <div style={{ fontSize:'.78rem', marginBottom:4 }}>{s.email}</div>
            <div style={{ fontSize:'.78rem', marginBottom:16 }}>{s.phone}</div>

            {/* WhatsApp CTA */}
            <a href={waHref(s.whatsapp)} target="_blank" rel="noopener"
               style={{ display:'inline-flex', alignItems:'center', gap:6, padding:'8px 14px', background:'#25D366', color:'white', borderRadius:4, fontSize:'.75rem', fontWeight:500, textDecoration:'none', marginBottom:12 }}>
              <WAIconSm size={13} />WhatsApp Us
            </a>

            {/* Social icons */}
            <div style={{ display:'flex', gap:10 }}>
              {[
                { icon:<InstagramIcon/>, href:s.instagram_url, label:'Instagram' },
                { icon:<FacebookIcon/>,  href:s.facebook_url,  label:'Facebook'  },
              ].map(({ icon, href, label }) => (
                <a key={label} href={href||'#'} target="_blank" rel="noopener" aria-label={label}
                   style={{ width:32, height:32, border:'1px solid rgba(240,235,227,.18)', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', color:'rgba(240,235,227,.45)', textDecoration:'none', transition:'all .2s' }}
                   onMouseOver={e=>{ e.currentTarget.style.borderColor='var(--acl)'; e.currentTarget.style.color='var(--acl)' }}
                   onMouseOut ={e=>{ e.currentTarget.style.borderColor='rgba(240,235,227,.18)'; e.currentTarget.style.color='rgba(240,235,227,.45)' }}>
                  {icon}
                </a>
              ))}
            </div>
          </div>

          {/* Link columns — appear side-by-side on all screen sizes */}
          {FOOTER_COLS.map(({ h, rows }) => (
            <div key={h} className="ft-link-col">
              <div className="col-heading" style={{ color:'#F0EBE3', fontSize:'.75rem', fontWeight:600, marginBottom:14, letterSpacing:'.07em' }}>{h}</div>
              <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                {rows.map(([label, path]) => (
                  <button key={label} onClick={() => go(path)} style={lnkStyle}
                    onMouseOver={e => e.target.style.color='var(--acl)'}
                    onMouseOut ={e => e.target.style.color='rgba(240,235,227,.45)'}>
                    {label}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* ── Bottom bar ── */}
        <div style={{ borderTop:'1px solid rgba(240,235,227,.1)', paddingTop:18, display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:10 }}>
          <div style={{ fontSize:'.72rem' }}>© 2024 Arav Interiors, Bangalore. All rights reserved.</div>
          <div style={{ display:'flex', gap:18 }}>
            {['Privacy','Terms','Sitemap'].map(l => (
              <a key={l} href="#" style={{ color:'rgba(240,235,227,.3)', fontSize:'.72rem', textDecoration:'none' }}>{l}</a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}
