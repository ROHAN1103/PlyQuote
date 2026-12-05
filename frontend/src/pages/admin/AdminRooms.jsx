import { useState, useEffect, useRef } from 'react'
import { roomsApi } from '../../services/api'

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000'
const imgSrc = url => url ? (url.startsWith('/') ? `${API}${url}` : url) : ''

function Toast({ msg, type='success', onClose }) {
  return <div style={{ position:'fixed', bottom:28, right:28, zIndex:9999, background:type==='success'?'#D1FAE5':'#FEE2E2', color:type==='success'?'#065F46':'#991B1B', padding:'13px 20px', borderRadius:6, fontSize:'.87rem', fontWeight:500, boxShadow:'0 8px 32px rgba(0,0,0,.14)', display:'flex', gap:12, alignItems:'center' }}>{msg}<button onClick={onClose} style={{background:'none',border:'none',cursor:'pointer',fontSize:'1.1rem'}}>×</button></div>
}

function RoomEditModal({ room, onSave, onClose }) {
  const [form, setForm]       = useState({ description: room.description||'', tags: (room.tags||[]).join(', '), image_url: room.image_url||'' })
  const [saving, setSaving]   = useState(false)
  const [uploading, setUp]    = useState(false)
  const fileRef               = useRef()
  const [preview, setPreview] = useState(room.image_url||'')
  const inp = { width:'100%', padding:'10px 12px', border:'1.5px solid var(--sf2)', borderRadius:3, fontSize:'.88rem', background:'var(--bg)', color:'var(--dk)', outline:'none' }

  const handleFile = async e => {
    const file = e.target.files[0]; if (!file) return
    setUp(true)
    try {
      const res = await roomsApi.uploadImage(room.slug, file)
      setPreview(res.url); setForm(f=>({...f, image_url: res.url}))
    } catch (err) { alert('Upload failed: '+err.message) }
    finally { setUp(false) }
  }

  const handleSave = async e => {
    e.preventDefault(); setSaving(true)
    try {
      const tags = form.tags.split(',').map(t=>t.trim()).filter(Boolean)
      const saved = await roomsApi.update(room.slug, { description: form.description, image_url: form.image_url, tags })
      onSave(saved)
    } catch (err) { alert('Save failed: '+err.message) }
    finally { setSaving(false) }
  }

  return (
    <div onClick={onClose} style={{ position:'fixed', inset:0, background:'rgba(0,0,0,.55)', zIndex:1000, display:'flex', alignItems:'center', justifyContent:'center', padding:24 }}>
      <div onClick={e=>e.stopPropagation()} style={{ background:'var(--bg)', borderRadius:8, width:'100%', maxWidth:520, border:'1px solid var(--sf2)', boxShadow:'0 32px 80px rgba(0,0,0,.3)' }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'18px 24px', borderBottom:'1px solid var(--sf2)' }}>
          <h3 style={{ fontFamily:'"Cormorant Garamond",serif', fontSize:'1.3rem', fontWeight:500 }}>Edit — {room.label}</h3>
          <button onClick={onClose} style={{ background:'none', border:'none', fontSize:'1.4rem', cursor:'pointer', color:'var(--lt)' }}>×</button>
        </div>
        <form onSubmit={handleSave} style={{ padding:24, display:'flex', flexDirection:'column', gap:14 }}>
          <div>
            <label style={{ display:'block', fontSize:'.74rem', fontWeight:500, color:'var(--md)', marginBottom:5, letterSpacing:'.04em' }}>DESCRIPTION</label>
            <textarea style={{ ...inp, resize:'vertical', minHeight:80 }} value={form.description} onChange={e=>setForm(f=>({...f,description:e.target.value}))} placeholder="Short description of this room type…"/>
          </div>
          <div>
            <label style={{ display:'block', fontSize:'.74rem', fontWeight:500, color:'var(--md)', marginBottom:5, letterSpacing:'.04em' }}>TAGS (comma-separated)</label>
            <input style={inp} value={form.tags} onChange={e=>setForm(f=>({...f,tags:e.target.value}))} placeholder="Sofas, TV Units, Lighting…"/>
          </div>
          <div style={{ background:'var(--sf)', border:'1px solid var(--sf2)', borderRadius:6, padding:16 }}>
            <label style={{ display:'block', fontSize:'.74rem', fontWeight:500, color:'var(--md)', marginBottom:10, letterSpacing:'.04em' }}>ROOM PHOTO</label>
            {preview && (
              <div style={{ marginBottom:12, borderRadius:4, overflow:'hidden', aspectRatio:'4/3', background:'var(--sf2)' }}>
                <img src={imgSrc(preview)} alt="preview" style={{ width:'100%', height:'100%', objectFit:'cover' }} onError={e=>e.currentTarget.style.display='none'}/>
              </div>
            )}
            <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
              <input style={inp} value={form.image_url} onChange={e=>{setForm(f=>({...f,image_url:e.target.value}));setPreview(e.target.value)}} placeholder="Paste URL or upload below…"/>
              <div>
                <input ref={fileRef} type="file" accept="image/*" onChange={handleFile} style={{ display:'none' }}/>
                <button type="button" onClick={()=>fileRef.current.click()} disabled={uploading}
                  style={{ padding:'8px 16px', background:'var(--ac)', color:'white', border:'none', borderRadius:3, cursor:'pointer', fontSize:'.82rem' }}>
                  {uploading ? 'Uploading…' : '↑ Upload Photo'}
                </button>
              </div>
            </div>
          </div>
          <div style={{ display:'flex', gap:10, justifyContent:'flex-end', marginTop:4 }}>
            <button type="button" onClick={onClose} style={{ padding:'10px 20px', background:'var(--sf)', border:'1px solid var(--sf2)', borderRadius:3, cursor:'pointer', fontSize:'.87rem' }}>Cancel</button>
            <button type="submit" disabled={saving} style={{ padding:'10px 24px', background:'var(--ac)', color:'white', border:'none', borderRadius:3, cursor:'pointer', fontSize:'.87rem', fontWeight:500 }}>
              {saving ? 'Saving…' : 'Save Room'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function AdminRooms() {
  const [rooms, setRooms]   = useState([])
  const [loading, setLoad]  = useState(true)
  const [editing, setEdit]  = useState(null)
  const [toast, setToast]   = useState(null)
  const showToast = (msg, type='success') => { setToast({msg,type}); setTimeout(()=>setToast(null),3200) }

  useEffect(() => { roomsApi.list().then(setRooms).catch(()=>showToast('Failed to load','error')).finally(()=>setLoad(false)) }, [])

  const handleSave = saved => {
    setRooms(rs => rs.map(r => r.slug===saved.slug ? saved : r))
    setEdit(null); showToast('Room updated!')
  }

  return (
    <div style={{ padding:'clamp(20px,4vw,40px)', background:'var(--bg)', minHeight:'100vh' }}>
      {toast && <Toast msg={toast.msg} type={toast.type} onClose={()=>setToast(null)}/>}
      {editing && <RoomEditModal room={editing} onSave={handleSave} onClose={()=>setEdit(null)}/>}
      <div style={{ marginBottom:28 }}>
        <h1 style={{ fontFamily:'"Cormorant Garamond",serif', fontSize:'clamp(1.6rem,3vw,2.2rem)', fontWeight:400 }}>Rooms</h1>
        <p style={{ color:'var(--lt)', fontSize:'.83rem', marginTop:2 }}>Update room photos, descriptions and tags shown on the site.</p>
      </div>
      {loading ? <p style={{ color:'var(--lt)' }}>Loading…</p> : (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(260px,1fr))', gap:18 }}>
          {rooms.map(room => (
            <div key={room.slug} style={{ background:'var(--sf)', borderRadius:8, overflow:'hidden', border:'1px solid var(--sf2)' }}>
              <div style={{ aspectRatio:'4/3', background:'var(--sf2)', overflow:'hidden' }}>
                {room.image_url
                  ? <img src={imgSrc(room.image_url)} alt={room.label} style={{ width:'100%', height:'100%', objectFit:'cover' }} onError={e=>e.currentTarget.style.display='none'}/>
                  : <div style={{ width:'100%', height:'100%', display:'flex', alignItems:'center', justifyContent:'center', color:'var(--lt)', fontSize:'.85rem' }}>No photo</div>}
              </div>
              <div style={{ padding:'16px 18px' }}>
                <div style={{ fontFamily:'"Cormorant Garamond",serif', fontSize:'1.2rem', fontWeight:500, marginBottom:4 }}>{room.label}</div>
                <div style={{ fontSize:'.78rem', color:'var(--lt)', marginBottom:12, lineHeight:1.5 }}>{room.description ? room.description.slice(0,80)+'…' : 'No description yet.'}</div>
                {(room.tags||[]).length > 0 && (
                  <div style={{ display:'flex', flexWrap:'wrap', gap:4, marginBottom:12 }}>
                    {(room.tags||[]).slice(0,3).map(t=><span key={t} style={{ padding:'2px 8px', background:'var(--sf2)', borderRadius:10, fontSize:'.72rem', color:'var(--md)' }}>{t}</span>)}
                    {(room.tags||[]).length>3 && <span style={{ fontSize:'.72rem', color:'var(--lt)' }}>+{room.tags.length-3}</span>}
                  </div>
                )}
                <button onClick={()=>setEdit(room)} style={{ width:'100%', padding:'9px', background:'var(--ac)', color:'white', border:'none', borderRadius:3, cursor:'pointer', fontSize:'.83rem', fontWeight:500 }}>
                  Edit Room
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
