import { useState, useEffect, useRef } from 'react'
import { projectsApi } from '../../services/api'

const TYPES = ['Full Home','Kitchen','Bedroom','Living Room','Study Room','Bathroom','Balcony']
const BLANK  = { title:'', type:'Full Home', area:'', image_url:'', sort_order:0, visible:true }

function Toast({ msg, type='success', onClose }) {
  return (
    <div style={{ position:'fixed', bottom:28, right:28, zIndex:9999, background: type==='success'?'#D1FAE5':'#FEE2E2', color: type==='success'?'#065F46':'#991B1B', padding:'13px 20px', borderRadius:6, fontSize:'.87rem', fontWeight:500, boxShadow:'0 8px 32px rgba(0,0,0,.14)', display:'flex', alignItems:'center', gap:12 }}>
      {msg}<button onClick={onClose} style={{ background:'none', border:'none', cursor:'pointer', fontSize:'1.1rem' }}>×</button>
    </div>
  )
}

function Confirm({ msg, onYes, onNo }) {
  return (
    <div onClick={onNo} style={{ position:'fixed', inset:0, background:'rgba(0,0,0,.55)', zIndex:1100, display:'flex', alignItems:'center', justifyContent:'center' }}>
      <div onClick={e=>e.stopPropagation()} style={{ background:'var(--bg)', borderRadius:8, padding:28, maxWidth:360, width:'100%', textAlign:'center', border:'1px solid var(--sf2)' }}>
        <p style={{ marginBottom:20, fontSize:'.93rem', color:'var(--md)' }}>{msg}</p>
        <div style={{ display:'flex', gap:10, justifyContent:'center' }}>
          <button onClick={onYes} style={{ padding:'9px 20px', background:'#DC2626', color:'white', border:'none', borderRadius:4, cursor:'pointer' }}>Delete</button>
          <button onClick={onNo}  style={{ padding:'9px 20px', background:'var(--sf)', border:'1px solid var(--sf2)', borderRadius:4, cursor:'pointer' }}>Cancel</button>
        </div>
      </div>
    </div>
  )
}

function ProjectModal({ project, onSave, onClose }) {
  const [form, setForm]       = useState(project || BLANK)
  const [saving, setSaving]   = useState(false)
  const [uploading, setUp]    = useState(false)
  const [preview, setPreview] = useState(form.image_url || '')
  const fileRef               = useRef()
  const isEdit                = !!project?.id

  const ch = k => e => setForm(f => ({ ...f, [k]: e.target.value }))
  const inp = { width:'100%', padding:'10px 12px', border:'1.5px solid var(--sf2)', borderRadius:3, fontSize:'.88rem', background:'var(--bg)', color:'var(--dk)', outline:'none' }

  const handleFile = async e => {
    const file = e.target.files[0]; if (!file) return
    if (!isEdit) { alert('Save the project first, then upload an image.'); return }
    setUp(true)
    try {
      const res = await projectsApi.uploadImage(form.id, file)
      setPreview(res.url); setForm(f => ({ ...f, image_url: res.url }))
    } catch (err) { alert('Upload failed: ' + err.message) }
    finally { setUp(false) }
  }

  const handleSave = async e => {
    e.preventDefault(); setSaving(true)
    try {
      const payload = { title:form.title, type:form.type, area:form.area, image_url:form.image_url, sort_order:Number(form.sort_order), visible:form.visible }
      const saved = isEdit ? await projectsApi.update(form.id, payload) : await projectsApi.create(payload)
      onSave(saved, !isEdit)
    } catch (err) { alert('Save failed: ' + err.message) }
    finally { setSaving(false) }
  }

  return (
    <div onClick={onClose} style={{ position:'fixed', inset:0, background:'rgba(0,0,0,.55)', zIndex:1000, display:'flex', alignItems:'center', justifyContent:'center', padding:24, overflowY:'auto' }}>
      <div onClick={e=>e.stopPropagation()} style={{ background:'var(--bg)', borderRadius:8, width:'100%', maxWidth:560, border:'1px solid var(--sf2)', boxShadow:'0 32px 80px rgba(0,0,0,.3)' }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'18px 24px', borderBottom:'1px solid var(--sf2)' }}>
          <h3 style={{ fontFamily:'"Cormorant Garamond",serif', fontSize:'1.3rem', fontWeight:500 }}>{isEdit ? 'Edit Project' : 'Add Project'}</h3>
          <button onClick={onClose} style={{ background:'none', border:'none', fontSize:'1.4rem', cursor:'pointer', color:'var(--lt)' }}>×</button>
        </div>
        <form onSubmit={handleSave} style={{ padding:24, display:'flex', flexDirection:'column', gap:14 }}>
          <div>
            <label style={{ display:'block', fontSize:'.74rem', fontWeight:500, color:'var(--md)', marginBottom:5, letterSpacing:'.04em' }}>PROJECT TITLE *</label>
            <input style={inp} value={form.title} onChange={ch('title')} required placeholder="e.g. 3BHK in Whitefield"/>
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
            <div>
              <label style={{ display:'block', fontSize:'.74rem', fontWeight:500, color:'var(--md)', marginBottom:5, letterSpacing:'.04em' }}>TYPE *</label>
              <select style={{ ...inp, cursor:'pointer' }} value={form.type} onChange={ch('type')}>
                {TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label style={{ display:'block', fontSize:'.74rem', fontWeight:500, color:'var(--md)', marginBottom:5, letterSpacing:'.04em' }}>AREA / LOCALITY *</label>
              <input style={inp} value={form.area} onChange={ch('area')} required placeholder="e.g. Whitefield"/>
            </div>
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
            <div>
              <label style={{ display:'block', fontSize:'.74rem', fontWeight:500, color:'var(--md)', marginBottom:5, letterSpacing:'.04em' }}>SORT ORDER</label>
              <input type="number" style={inp} value={form.sort_order} onChange={ch('sort_order')} min={0}/>
            </div>
            <div style={{ display:'flex', alignItems:'flex-end', gap:8, paddingBottom:2 }}>
              <label style={{ display:'flex', alignItems:'center', gap:8, cursor:'pointer', fontSize:'.88rem', color:'var(--md)' }}>
                <input type="checkbox" checked={form.visible} onChange={e=>setForm(f=>({...f,visible:e.target.checked}))} style={{ width:16, height:16, accentColor:'var(--ac)' }}/>
                Visible on site
              </label>
            </div>
          </div>

          {/* Image */}
          <div style={{ background:'var(--sf)', border:'1px solid var(--sf2)', borderRadius:6, padding:16 }}>
            <label style={{ display:'block', fontSize:'.74rem', fontWeight:500, color:'var(--md)', marginBottom:10, letterSpacing:'.04em' }}>PROJECT PHOTO</label>
            {preview && (
              <div style={{ marginBottom:12, borderRadius:4, overflow:'hidden', aspectRatio:'16/9', background:'var(--sf2)' }}>
                <img src={preview.startsWith('/') ? `${import.meta.env.VITE_API_URL||'http://localhost:8000'}${preview}` : preview}
                     alt="preview" style={{ width:'100%', height:'100%', objectFit:'cover', display:'block' }}
                     onError={e=>e.currentTarget.style.display='none'}/>
              </div>
            )}
            <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
              <div>
                <div style={{ fontSize:'.75rem', color:'var(--lt)', marginBottom:5 }}>Image URL (paste a link)</div>
                <input style={inp} value={form.image_url || ''} onChange={e=>{ch('image_url')(e);setPreview(e.target.value)}} placeholder="https://… or /images/projects/photo.jpg"/>
              </div>
              {isEdit && (
                <div>
                  <div style={{ fontSize:'.75rem', color:'var(--lt)', marginBottom:5 }}>— or upload a file —</div>
                  <input ref={fileRef} type="file" accept="image/*" onChange={handleFile} style={{ display:'none' }}/>
                  <button type="button" onClick={()=>fileRef.current.click()} disabled={uploading}
                    style={{ padding:'8px 16px', background:'var(--ac)', color:'white', border:'none', borderRadius:3, cursor:'pointer', fontSize:'.82rem' }}>
                    {uploading ? 'Uploading…' : 'Upload Photo'}
                  </button>
                </div>
              )}
              {!isEdit && <div style={{ fontSize:'.75rem', color:'var(--lt)', fontStyle:'italic' }}>💡 Save the project first, then upload a photo.</div>}
            </div>
          </div>

          <div style={{ display:'flex', gap:10, justifyContent:'flex-end', marginTop:4 }}>
            <button type="button" onClick={onClose} style={{ padding:'10px 20px', background:'var(--sf)', border:'1px solid var(--sf2)', borderRadius:3, cursor:'pointer', fontSize:'.87rem' }}>Cancel</button>
            <button type="submit" disabled={saving} style={{ padding:'10px 24px', background:'var(--ac)', color:'white', border:'none', borderRadius:3, cursor:'pointer', fontSize:'.87rem', fontWeight:500 }}>
              {saving ? 'Saving…' : isEdit ? 'Save Changes' : 'Create Project'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function AdminProjects() {
  const [projects, setProjects] = useState([])
  const [loading, setLoading]   = useState(true)
  const [modal, setModal]       = useState(null) // null | 'add' | project obj
  const [confirm, setConfirm]   = useState(null) // null | id
  const [toast, setToast]       = useState(null)
  const [search, setSearch]     = useState('')

  const showToast = (msg, type='success') => { setToast({ msg, type }); setTimeout(()=>setToast(null), 3500) }

  useEffect(() => {
    projectsApi.list().then(setProjects).catch(()=>showToast('Failed to load projects','error')).finally(()=>setLoading(false))
  }, [])

  const handleSave = (saved, isNew) => {
    setProjects(ps => isNew ? [...ps, saved] : ps.map(p => p.id===saved.id ? saved : p))
    setModal(null)
    showToast(isNew ? 'Project created!' : 'Project updated!')
  }

  const handleDelete = async id => {
    try {
      await projectsApi.remove(id)
      setProjects(ps => ps.filter(p => p.id !== id))
      setConfirm(null)
      showToast('Project deleted.')
    } catch (err) { showToast('Delete failed: '+err.message, 'error') }
  }

  const filtered = projects.filter(p =>
    p.title.toLowerCase().includes(search.toLowerCase()) ||
    p.type.toLowerCase().includes(search.toLowerCase()) ||
    p.area.toLowerCase().includes(search.toLowerCase())
  )

  const th = { padding:'10px 14px', textAlign:'left', fontSize:'.72rem', fontWeight:600, color:'var(--lt)', letterSpacing:'.07em', borderBottom:'1px solid var(--sf2)', whiteSpace:'nowrap' }
  const td = { padding:'12px 14px', fontSize:'.85rem', borderBottom:'1px solid var(--sf)', verticalAlign:'middle' }

  return (
    <div style={{ padding:'clamp(20px,4vw,40px)', background:'var(--bg)', minHeight:'100vh' }}>
      {toast && <Toast msg={toast.msg} type={toast.type} onClose={()=>setToast(null)}/>}
      {confirm && <Confirm msg="Delete this project permanently?" onYes={()=>handleDelete(confirm)} onNo={()=>setConfirm(null)}/>}
      {modal !== null && <ProjectModal project={modal==='add'?null:modal} onSave={handleSave} onClose={()=>setModal(null)}/>}

      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:24, flexWrap:'wrap', gap:12 }}>
        <div>
          <h1 style={{ fontFamily:'"Cormorant Garamond",serif', fontSize:'clamp(1.6rem,3vw,2.2rem)', fontWeight:400 }}>Projects</h1>
          <p style={{ color:'var(--lt)', fontSize:'.83rem', marginTop:2 }}>{projects.length} projects total</p>
        </div>
        <button onClick={()=>setModal('add')} style={{ padding:'10px 22px', background:'var(--ac)', color:'white', border:'none', borderRadius:2, cursor:'pointer', fontSize:'.875rem', fontWeight:500 }}>
          + Add Project
        </button>
      </div>

      <div style={{ marginBottom:16 }}>
        <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search by title, type or area…"
          style={{ padding:'10px 14px', border:'1.5px solid var(--sf2)', borderRadius:4, fontSize:'.88rem', background:'var(--bg)', color:'var(--dk)', outline:'none', width:'100%', maxWidth:360 }}/>
      </div>

      {loading ? <p style={{ color:'var(--lt)' }}>Loading…</p> : (
        <div style={{ background:'var(--sf)', borderRadius:8, border:'1px solid var(--sf2)', overflow:'hidden' }}>
          <div style={{ overflowX:'auto' }}>
            <table style={{ width:'100%', borderCollapse:'collapse' }}>
              <thead style={{ background:'var(--sf2)' }}>
                <tr>
                  <th style={th}>#</th>
                  <th style={th}>Photo</th>
                  <th style={th}>Title</th>
                  <th style={th}>Type</th>
                  <th style={th}>Area</th>
                  <th style={th}>Order</th>
                  <th style={th}>Visible</th>
                  <th style={th}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(p => (
                  <tr key={p.id} onMouseOver={e=>e.currentTarget.style.background='var(--sf2)'} onMouseOut={e=>e.currentTarget.style.background='transparent'}>
                    <td style={td}><span style={{ color:'var(--lt)', fontSize:'.78rem' }}>{p.id}</span></td>
                    <td style={td}>
                      <div style={{ width:60, height:40, borderRadius:3, overflow:'hidden', background:'var(--sf2)', flexShrink:0 }}>
                        {p.image_url && <img src={p.image_url.startsWith('/')?`${import.meta.env.VITE_API_URL||'http://localhost:8000'}${p.image_url}`:p.image_url} alt="" style={{ width:'100%', height:'100%', objectFit:'cover' }} onError={e=>e.currentTarget.style.display='none'}/>}
                      </div>
                    </td>
                    <td style={{ ...td, fontWeight:500 }}>{p.title}</td>
                    <td style={td}><span style={{ padding:'3px 10px', background:'var(--sf2)', borderRadius:12, fontSize:'.76rem' }}>{p.type}</span></td>
                    <td style={td}>{p.area}</td>
                    <td style={td}>{p.sort_order}</td>
                    <td style={td}>
                      <span style={{ padding:'3px 10px', background: p.visible?'#D1FAE5':'#FEE2E2', color: p.visible?'#065F46':'#991B1B', borderRadius:12, fontSize:'.76rem' }}>
                        {p.visible ? 'Yes' : 'No'}
                      </span>
                    </td>
                    <td style={td}>
                      <div style={{ display:'flex', gap:6 }}>
                        <button onClick={()=>setModal(p)} style={{ padding:'5px 12px', background:'var(--ac)', color:'white', border:'none', borderRadius:3, cursor:'pointer', fontSize:'.78rem' }}>Edit</button>
                        <button onClick={()=>setConfirm(p.id)} style={{ padding:'5px 12px', background:'#FEE2E2', color:'#991B1B', border:'none', borderRadius:3, cursor:'pointer', fontSize:'.78rem' }}>Del</button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr><td colSpan={8} style={{ padding:32, textAlign:'center', color:'var(--lt)', fontSize:'.88rem' }}>No projects found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
