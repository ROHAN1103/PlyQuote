import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { projectsApi, resolveImg } from '../services/api'
import { PROJECTS, PORTFOLIO_CATS } from '../data/content'

export default function Portfolio() {
  const navigate              = useNavigate()
  const [projects, setProjects] = useState([])
  const [loading, setLoading]   = useState(true)
  const [cat, setCat]           = useState('All')
  const [lightbox, setLightbox] = useState(null)

  useEffect(() => {
    projectsApi.list()
      .then(data => setProjects(data.filter(p => p.visible !== false)))
      .catch(() => {
        // API unreachable — fall back to static list (no uploaded photos)
        setProjects(PROJECTS)
      })
      .finally(() => setLoading(false))
  }, [])

  const filtered = cat === 'All'
    ? projects
    : projects.filter(p => p.type === cat)

  return (
    <div style={{ paddingTop: 72 }}>
      {/* Header */}
      <div style={{ background: 'var(--sf)', padding: 'clamp(44px,6vw,72px) clamp(20px,5vw,60px) 36px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
            <span style={{ display: 'inline-block', width: 28, height: 1.5, background: 'var(--ac)' }}/>
            <span style={{ fontSize: '.72rem', letterSpacing: '.15em', color: 'var(--ac)' }}>BANGALORE</span>
          </div>
          <h1 className="serif" style={{ fontSize: 'clamp(2.4rem,5vw,4rem)', fontWeight: 400, letterSpacing: '-.025em', marginBottom: 12 }}>Our Portfolio</h1>
          <p style={{ color: 'var(--md)', fontSize: '1rem', maxWidth: 480, lineHeight: 1.7, fontWeight: 300 }}>
            Homes we've designed across Bangalore — each one a reflection of the people who live in it.
          </p>
        </div>
      </div>

      {/* Sticky filter */}
      <div style={{ background: 'var(--bg)', borderBottom: '1px solid var(--sf2)', position: 'sticky', top: 72, zIndex: 50, padding: '0 clamp(20px,5vw,60px)' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div className="filter-bar">
            {PORTFOLIO_CATS.map(c => (
              <button key={c} onClick={() => setCat(c)}
                style={{ background: 'none', border: 'none', borderBottom: `2px solid ${cat === c ? 'var(--ac)' : 'transparent'}`, padding: '15px 18px', fontSize: '.83rem', color: cat === c ? 'var(--ac)' : 'var(--md)', fontWeight: cat === c ? 500 : 400, cursor: 'pointer', whiteSpace: 'nowrap', transition: 'color .2s,border-color .2s' }}>
                {c}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Grid */}
      <div style={{ padding: '36px clamp(20px,5vw,60px) 72px', background: 'var(--bg)' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}>
              <div style={{ width: 32, height: 32, border: '2px solid var(--sf2)', borderTopColor: 'var(--ac)', borderRadius: '50%', animation: 'spin .7s linear infinite' }}/>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(300px,1fr))', gap: 18 }}>
              {filtered.map(project => (
                <ProjectCard key={project.id || project.title} project={project} onClick={() => setLightbox(project)} />
              ))}
              {filtered.length === 0 && (
                <p style={{ color: 'var(--lt)', gridColumn: '1/-1', textAlign: 'center', padding: 40 }}>No projects in this category yet.</p>
              )}
            </div>
          )}

          <div style={{ textAlign: 'center', marginTop: 60, paddingTop: 48, borderTop: '1px solid var(--sf2)' }}>
            <h3 className="serif" style={{ fontSize: '1.9rem', fontWeight: 400, marginBottom: 10 }}>Like what you see?</h3>
            <p style={{ color: 'var(--lt)', fontSize: '.9rem', marginBottom: 22 }}>Book a free consult and let's talk about your home.</p>
            <button onClick={() => navigate('/contact')} className="btn-p" style={{ padding: '13px 32px' }}>Start Your Project</button>
          </div>
        </div>
      </div>

      {/* Lightbox */}
      {lightbox && <Lightbox project={lightbox} onClose={() => setLightbox(null)} navigate={navigate} />}
    </div>
  )
}

function ProjectCard({ project, onClick }) {
  const src = resolveImg(project.image_url || project.image)
  return (
    <div onClick={onClick}
      style={{ borderRadius: 6, overflow: 'hidden', border: '1px solid var(--sf2)', cursor: 'pointer', position: 'relative', background: 'var(--sf)' }}
      onMouseOver={e => e.currentTarget.querySelector('.pov').style.opacity = '1'}
      onMouseOut ={e => e.currentTarget.querySelector('.pov').style.opacity = '0'}>
      <div style={{ aspectRatio: '4/3', overflow: 'hidden', background: 'var(--sf2)' }}>
        {src ? (
          <img src={src} alt={project.title} loading="lazy"
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', transition: 'transform .4s' }}
            onMouseOver={e => e.currentTarget.style.transform = 'scale(1.04)'}
            onMouseOut ={e => e.currentTarget.style.transform = 'scale(1)'}
            onError={e => { e.currentTarget.style.display = 'none' }}/>
        ) : (
          <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--lt)', fontSize: '.83rem', flexDirection: 'column', gap: 8 }}>
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21,15 16,10 5,21"/></svg>
            No photo yet
          </div>
        )}
      </div>
      <div className="pov" style={{ position: 'absolute', inset: 0, background: 'rgba(28,28,26,.68)', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', padding: 22, opacity: 0, transition: 'opacity .3s' }}>
        <div style={{ fontSize: '.7rem', letterSpacing: '.1em', color: 'var(--acl)', marginBottom: 4 }}>{project.type} · {project.area}</div>
        <div className="serif" style={{ fontSize: '1.4rem', fontWeight: 500, color: 'white' }}>{project.title}</div>
      </div>
      <div style={{ padding: '14px 18px' }}>
        <div className="serif" style={{ fontSize: '1.1rem', fontWeight: 500, marginBottom: 3 }}>{project.title}</div>
        <div style={{ fontSize: '.77rem', color: 'var(--lt)' }}>{project.type} · {project.area}, Bangalore</div>
      </div>
    </div>
  )
}

function Lightbox({ project, onClose, navigate }) {
  const src = resolveImg(project.image_url || project.image)
  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.88)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div onClick={e => e.stopPropagation()} style={{ background: 'var(--bg)', borderRadius: 8, overflow: 'hidden', maxWidth: 760, width: '100%', boxShadow: '0 32px 80px rgba(0,0,0,.5)' }}>
        <div style={{ aspectRatio: '4/3', background: 'var(--sf2)' }}>
          {src
            ? <img src={src} alt={project.title} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} onError={e => { e.currentTarget.style.display = 'none' }}/>
            : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--lt)' }}>No photo available</div>}
        </div>
        <div style={{ padding: '20px 28px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <div style={{ fontSize: '.72rem', color: 'var(--ac)', letterSpacing: '.1em', marginBottom: 6 }}>{project.type} · {project.area}, Bangalore</div>
            <div className="serif" style={{ fontSize: '1.6rem', fontWeight: 500 }}>{project.title}</div>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={() => { onClose(); navigate('/contact') }} className="btn-p" style={{ padding: '10px 20px', fontSize: '.83rem' }}>Enquire</button>
            <button onClick={onClose} style={{ background: 'var(--sf)', border: '1px solid var(--sf2)', borderRadius: 4, padding: '10px 16px', cursor: 'pointer', fontSize: '.83rem', color: 'var(--md)' }}>Close</button>
          </div>
        </div>
      </div>
    </div>
  )
}
