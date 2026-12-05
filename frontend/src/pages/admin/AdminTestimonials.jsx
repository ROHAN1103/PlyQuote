import { useState, useEffect } from 'react'
import { testimonialsApi } from '../../services/api'

const BLANK = { name:'', location:'', project_type:'', quote:'', sort_order:0, visible:true }

function Toast({ msg, type='success', onClose }) {
  return <div style={{ position:'fixed', bottom:28, right:28, zIndex:9999, background:type==='success'?'#D1FAE5':'#FEE2E2', color:type==='success'?'#065F46':'#991B1B', padding:'13px 20px', borderRadius:6, fontSize:'.87rem', fontWeight:500, boxShadow:'0 8px 32px rgba(0,0,0,.14)', display:'flex', gap:12, alignItems:'center' }}>{msg}<button onClick={onClose} style={{background:'none',border:'none',cursor:'pointer',fontSize:'1.1rem'}}>×</button></div>
}

function Confirm({ msg, onYes, onNo }) {
  return <div onClick={onNo} style={{ position:'fixed', inset:0, background:'rgba(0,0,0,.55)', zIndex:1100, display:'flex', alignItems:'center', justifyContent:'center' }}><div onClick={e=>e.stopPropagation()} style={{ background:'var(--bg)', borderRadius:8, padding:28, maxWidth:360, width:'100%', textAlign:'center', border:'1px solid var(--sf2)' }}><p style={{ marginBottom:20, fontSize:'.93rem', color:'var(--md)' }}>{msg}</p><div style={{ display:'flex', gap:10, justifyContent:'center' }}><button onClick={onYes} style={{ padding:'9px 20px', background:'#DC2626', color:'white', border:'none', borderRadius:4, cursor:'pointer' }}>Delete</button><button onClick={onNo} style={{ padding:'9px 20px', background:'var(--sf)', border:'1px solid var(--sf2)', borderRadius:4, cursor:'pointer' }}>Cancel</button></div></div></div>
}

function TestiModal({ item, onSave, onClose }) {
  const [form, setForm]     = useState(item || BLANK)
  const [saving, setSaving] = useState(false)
  const isEdit = !!item?.id
  const inp = { width:'100%', padding:'10px 12px', border:'1.5px solid var(--sf2)', borderRadius:3, fontSize:'.88rem', background:'var(--bg)', color:'var(--dk)', outline:'none' }
  const ch  = k => e => setForm(f=>({...f, [k]: e.target.value}))

  const handleSave = async e => {
    e.preventDefault(); setSaving(true)
    try {
      const payload = { name:form.name, location:form.location, project_type:form.project_type, quote:form.quote, sort_order:Number(form.sort_order), visible:form.visible }
      const saved = isEdit ? await testimonialsApi.update(form.id, payload) : await testimonialsApi.create(payload)
      onSave(saved, !isEdit)
    } catch (err) { alert('Save failed: '+err.message) }
    finally { setSaving(false) }
  }

  return (
    <div onClick={onClose} style={{ position:'fixed', inset:0, background:'rgba(0,0,0,.55)', zIndex:1000, display:'flex', alignItems:'center', justifyContent:'center', padding:24 }}>
      <div onClick={e=>e.stopPropagation()} style={{ background:'var(--bg)', borderRadius:8, width:'100%', maxWidth:520, border:'1px solid var(--sf2)', boxShadow:'0 32px 80px rgba(0,0,0,.3)' }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'18px 24px', borderBottom:'1px solid var(--sf2)' }}>
          <h3 style={{ fontFamily:'"Cormorant Garamond",serif', fontSize:'1.3rem', fontWeight:500 }}>{isEdit?'Edit':'Add'} Testimonial</h3>
          <button onClick={onClose} style={{ background:'none', border:'none', fontSize:'1.4rem', cursor:'pointer', color:'var(--lt)' }}>×</button>
        </div>
        <form onSubmit={handleSave} style={{ padding:24, display:'flex', flexDirection:'column', gap:14 }}>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
            <div><label style={{ display:'block', fontSize:'.74rem', fontWeight:500, color:'var(--md)', marginBottom:5, letterSpacing:'.04em' }}>CLIENT NAME *</label><input style={inp} value={form.name} onChange={ch('name')} required placeholder="Priya Nair"/></div>
            <div><label style={{ display:'block', fontSize:'.74rem', fontWeight:500, color:'var(--md)', marginBottom:5, letterSpacing:'.04em' }}>LOCATION</label><input style={inp} value={form.location||''} onChange={ch('location')} placeholder="Whitefield, Bangalore"/></div>
          </div>
          <div><label style={{ display:'block', fontSize:'.74rem', fontWeight:500, color:'var(--md)', marginBottom:5, letterSpacing:'.04em' }}>PROJECT TYPE</label><input style={inp} value={form.project_type||''} onChange={ch('project_type')} placeholder="Full Home, 3BHK"/></div>
          <div><label style={{ display:'block', fontSize:'.74rem', fontWeight:500, color:'var(--md)', marginBottom:5, letterSpacing:'.04em' }}>QUOTE *</label><textarea style={{ ...inp, resize:'vertical', minHeight:100 }} value={form.quote} onChange={ch('quote')} required placeholder="Client's testimonial…"/></div>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, alignItems:'center' }}>
            <div><label style={{ display:'block', fontSize:'.74rem', fontWeight:500, color:'var(--md)', marginBottom:5, letterSpacing:'.04em' }}>SORT ORDER</label><input type="number" style={inp} value={form.sort_order} onChange={ch('sort_order')} min={0}/></div>
            <label style={{ display:'flex', alignItems:'center', gap:8, cursor:'pointer', fontSize:'.88rem', color:'var(--md)', marginTop:16 }}>
              <input type="checkbox" checked={form.visible} onChange={e=>setForm(f=>({...f,visible:e.target.checked}))} style={{ width:16, height:16, accentColor:'var(--ac)' }}/>Visible on site
            </label>
          </div>
          <div style={{ display:'flex', gap:10, justifyContent:'flex-end', marginTop:4 }}>
            <button type="button" onClick={onClose} style={{ padding:'10px 20px', background:'var(--sf)', border:'1px solid var(--sf2)', borderRadius:3, cursor:'pointer', fontSize:'.87rem' }}>Cancel</button>
            <button type="submit" disabled={saving} style={{ padding:'10px 24px', background:'var(--ac)', color:'white', border:'none', borderRadius:3, cursor:'pointer', fontSize:'.87rem', fontWeight:500 }}>{saving?'Saving…':isEdit?'Save Changes':'Add Testimonial'}</button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function AdminTestimonials() {
  const [items, setItems]   = useState([])
  const [loading, setLoad]  = useState(true)
  const [modal, setModal]   = useState(null)
  const [confirm, setConf]  = useState(null)
  const [toast, setToast]   = useState(null)
  const showToast = (msg, type='success') => { setToast({msg,type}); setTimeout(()=>setToast(null),3200) }

  useEffect(() => { testimonialsApi.list().then(setItems).catch(()=>showToast('Failed to load','error')).finally(()=>setLoad(false)) }, [])

  const handleSave = (saved, isNew) => {
    setItems(it => isNew ? [...it, saved] : it.map(i=>i.id===saved.id?saved:i))
    setModal(null); showToast(isNew?'Testimonial added!':'Testimonial updated!')
  }

  const handleDelete = async id => {
    try { await testimonialsApi.remove(id); setItems(it=>it.filter(i=>i.id!==id)); setConf(null); showToast('Deleted.') }
    catch(err) { showToast('Delete failed: '+err.message,'error') }
  }

  const th = { padding:'10px 14px', textAlign:'left', fontSize:'.72rem', fontWeight:600, color:'var(--lt)', letterSpacing:'.07em', borderBottom:'1px solid var(--sf2)' }
  const td = { padding:'12px 14px', fontSize:'.85rem', borderBottom:'1px solid var(--sf)', verticalAlign:'middle' }

  return (
    <div style={{ padding:'clamp(20px,4vw,40px)', background:'var(--bg)', minHeight:'100vh' }}>
      {toast && <Toast msg={toast.msg} type={toast.type} onClose={()=>setToast(null)}/>}
      {confirm && <Confirm msg="Delete this testimonial?" onYes={()=>handleDelete(confirm)} onNo={()=>setConf(null)}/>}
      {modal !== null && <TestiModal item={modal==='add'?null:modal} onSave={handleSave} onClose={()=>setModal(null)}/>}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:24, flexWrap:'wrap', gap:12 }}>
        <div>
          <h1 style={{ fontFamily:'"Cormorant Garamond",serif', fontSize:'clamp(1.6rem,3vw,2.2rem)', fontWeight:400 }}>Testimonials</h1>
          <p style={{ color:'var(--lt)', fontSize:'.83rem', marginTop:2 }}>{items.length} client stories</p>
        </div>
        <button onClick={()=>setModal('add')} style={{ padding:'10px 22px', background:'var(--ac)', color:'white', border:'none', borderRadius:2, cursor:'pointer', fontSize:'.875rem', fontWeight:500 }}>+ Add Testimonial</button>
      </div>
      {loading ? <p style={{ color:'var(--lt)' }}>Loading…</p> : (
        <div style={{ background:'var(--sf)', borderRadius:8, border:'1px solid var(--sf2)', overflow:'hidden' }}>
          <div style={{ overflowX:'auto' }}>
            <table style={{ width:'100%', borderCollapse:'collapse' }}>
              <thead style={{ background:'var(--sf2)' }}>
                <tr><th style={th}>#</th><th style={th}>Name</th><th style={th}>Location</th><th style={th}>Project</th><th style={th}>Quote</th><th style={th}>Visible</th><th style={th}>Actions</th></tr>
              </thead>
              <tbody>
                {items.map(t=>(
                  <tr key={t.id} onMouseOver={e=>e.currentTarget.style.background='var(--sf2)'} onMouseOut={e=>e.currentTarget.style.background='transparent'}>
                    <td style={td}><span style={{ color:'var(--lt)', fontSize:'.78rem' }}>{t.id}</span></td>
                    <td style={{ ...td, fontWeight:500 }}>{t.name}</td>
                    <td style={td}>{t.location||'—'}</td>
                    <td style={td}><span style={{ padding:'3px 10px', background:'var(--sf2)', borderRadius:12, fontSize:'.76rem' }}>{t.project_type||'—'}</span></td>
                    <td style={{ ...td, maxWidth:260 }}><span style={{ display:'-webkit-box', WebkitLineClamp:2, WebkitBoxOrient:'vertical', overflow:'hidden', fontSize:'.82rem', color:'var(--md)' }}>{t.quote}</span></td>
                    <td style={td}><span style={{ padding:'3px 10px', background:t.visible?'#D1FAE5':'#FEE2E2', color:t.visible?'#065F46':'#991B1B', borderRadius:12, fontSize:'.76rem' }}>{t.visible?'Yes':'No'}</span></td>
                    <td style={td}><div style={{ display:'flex', gap:6 }}><button onClick={()=>setModal(t)} style={{ padding:'5px 12px', background:'var(--ac)', color:'white', border:'none', borderRadius:3, cursor:'pointer', fontSize:'.78rem' }}>Edit</button><button onClick={()=>setConf(t.id)} style={{ padding:'5px 12px', background:'#FEE2E2', color:'#991B1B', border:'none', borderRadius:3, cursor:'pointer', fontSize:'.78rem' }}>Del</button></div></td>
                  </tr>
                ))}
                {items.length===0&&<tr><td colSpan={7} style={{ padding:32, textAlign:'center', color:'var(--lt)' }}>No testimonials yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
