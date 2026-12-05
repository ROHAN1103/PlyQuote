import { useState, useEffect } from 'react'
import { contentApi } from '../../services/api'

function Toast({ msg, type='success', onClose }) {
  return <div style={{ position:'fixed', bottom:28, right:28, zIndex:9999, background:type==='success'?'#D1FAE5':'#FEE2E2', color:type==='success'?'#065F46':'#991B1B', padding:'13px 20px', borderRadius:6, fontSize:'.87rem', fontWeight:500, boxShadow:'0 8px 32px rgba(0,0,0,.14)', display:'flex', gap:12, alignItems:'center' }}>{msg}<button onClick={onClose} style={{background:'none',border:'none',cursor:'pointer',fontSize:'1.1rem'}}>×</button></div>
}
function Confirm({ msg, onYes, onNo }) {
  return <div onClick={onNo} style={{ position:'fixed', inset:0, background:'rgba(0,0,0,.55)', zIndex:1100, display:'flex', alignItems:'center', justifyContent:'center' }}><div onClick={e=>e.stopPropagation()} style={{ background:'var(--bg)', borderRadius:8, padding:28, maxWidth:360, width:'100%', textAlign:'center', border:'1px solid var(--sf2)' }}><p style={{ marginBottom:20, fontSize:'.93rem', color:'var(--md)' }}>{msg}</p><div style={{ display:'flex', gap:10, justifyContent:'center' }}><button onClick={onYes} style={{ padding:'9px 20px', background:'#DC2626', color:'white', border:'none', borderRadius:4, cursor:'pointer' }}>Delete</button><button onClick={onNo} style={{ padding:'9px 20px', background:'var(--sf)', border:'1px solid var(--sf2)', borderRadius:4, cursor:'pointer' }}>Cancel</button></div></div></div>
}

const inp = { width:'100%', padding:'10px 12px', border:'1.5px solid var(--sf2)', borderRadius:3, fontSize:'.88rem', background:'var(--bg)', color:'var(--dk)', outline:'none' }
const lbl = { display:'block', fontSize:'.74rem', fontWeight:500, color:'var(--md)', marginBottom:5, letterSpacing:'.04em' }

/* ── Process Steps Panel ── */
function ProcessPanel({ showToast }) {
  const [steps, setSteps]   = useState([])
  const [editing, setEdit]  = useState(null)
  const [loading, setLoad]  = useState(true)
  const [saving, setSave]   = useState(false)

  useEffect(() => { contentApi.getProcess().then(setSteps).finally(()=>setLoad(false)) }, [])

  const handleSave = async e => {
    e.preventDefault(); setSave(true)
    try {
      const form = editing
      const payload = { number:form.number, title:form.title, duration:form.duration, description:form.description, bullets: form.bulletsText.split('\n').map(b=>b.trim()).filter(Boolean), sort_order:Number(form.sort_order) }
      const saved = await contentApi.updateProcess(form.id, payload)
      setSteps(ss => ss.map(s=>s.id===saved.id?saved:s))
      setEdit(null); showToast('Step updated!')
    } catch(err) { showToast('Failed: '+err.message,'error') }
    finally { setSave(false) }
  }

  const openEdit = s => setEdit({ ...s, bulletsText: (s.bullets||[]).join('\n') })

  return (
    <div>
      {editing && (
        <div onClick={()=>setEdit(null)} style={{ position:'fixed', inset:0, background:'rgba(0,0,0,.55)', zIndex:1000, display:'flex', alignItems:'center', justifyContent:'center', padding:24 }}>
          <div onClick={e=>e.stopPropagation()} style={{ background:'var(--bg)', borderRadius:8, width:'100%', maxWidth:540, border:'1px solid var(--sf2)', boxShadow:'0 32px 80px rgba(0,0,0,.3)' }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'18px 24px', borderBottom:'1px solid var(--sf2)' }}>
              <h3 style={{ fontFamily:'"Cormorant Garamond",serif', fontSize:'1.3rem', fontWeight:500 }}>Edit Step {editing.number}</h3>
              <button onClick={()=>setEdit(null)} style={{ background:'none', border:'none', fontSize:'1.4rem', cursor:'pointer', color:'var(--lt)' }}>×</button>
            </div>
            <form onSubmit={handleSave} style={{ padding:24, display:'flex', flexDirection:'column', gap:14 }}>
              <div style={{ display:'grid', gridTemplateColumns:'80px 1fr', gap:12 }}>
                <div><label style={lbl}>NO.</label><input style={inp} value={editing.number} onChange={e=>setEdit(v=>({...v,number:e.target.value}))}/></div>
                <div><label style={lbl}>DURATION</label><input style={inp} value={editing.duration||''} onChange={e=>setEdit(v=>({...v,duration:e.target.value}))} placeholder="Week 1–3"/></div>
              </div>
              <div><label style={lbl}>TITLE *</label><input style={inp} required value={editing.title} onChange={e=>setEdit(v=>({...v,title:e.target.value}))}/></div>
              <div><label style={lbl}>DESCRIPTION</label><textarea style={{ ...inp, resize:'vertical', minHeight:80 }} value={editing.description||''} onChange={e=>setEdit(v=>({...v,description:e.target.value}))}/></div>
              <div><label style={lbl}>BULLET POINTS (one per line)</label><textarea style={{ ...inp, resize:'vertical', minHeight:90, fontFamily:'monospace', fontSize:'.83rem' }} value={editing.bulletsText} onChange={e=>setEdit(v=>({...v,bulletsText:e.target.value}))}/></div>
              <div style={{ display:'flex', gap:10, justifyContent:'flex-end' }}>
                <button type="button" onClick={()=>setEdit(null)} style={{ padding:'10px 20px', background:'var(--sf)', border:'1px solid var(--sf2)', borderRadius:3, cursor:'pointer', fontSize:'.87rem' }}>Cancel</button>
                <button type="submit" disabled={saving} style={{ padding:'10px 24px', background:'var(--ac)', color:'white', border:'none', borderRadius:3, cursor:'pointer', fontSize:'.87rem', fontWeight:500 }}>{saving?'Saving…':'Save Step'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
      {loading ? <p style={{ color:'var(--lt)' }}>Loading…</p> : (
        <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
          {steps.map(s => (
            <div key={s.id} style={{ background:'var(--sf)', border:'1px solid var(--sf2)', borderRadius:6, padding:'16px 20px', display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap:16 }}>
              <div style={{ flex:1 }}>
                <div style={{ display:'flex', gap:10, alignItems:'center', marginBottom:4 }}>
                  <span style={{ fontFamily:'"Cormorant Garamond",serif', fontSize:'1.4rem', fontWeight:300, color:'var(--ac)' }}>{s.number}</span>
                  <span style={{ fontWeight:500, fontSize:'.93rem' }}>{s.title}</span>
                  <span style={{ fontSize:'.75rem', color:'var(--lt)', marginLeft:4 }}>{s.duration}</span>
                </div>
                <p style={{ fontSize:'.83rem', color:'var(--md)', margin:0, lineHeight:1.5 }}>{s.description?.slice(0,100)}…</p>
              </div>
              <button onClick={()=>openEdit(s)} style={{ padding:'6px 16px', background:'var(--ac)', color:'white', border:'none', borderRadius:3, cursor:'pointer', fontSize:'.8rem', flexShrink:0 }}>Edit</button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

/* ── FAQ Panel ── */
function FaqPanel({ showToast }) {
  const [items, setItems]   = useState([])
  const [loading, setLoad]  = useState(true)
  const [modal, setModal]   = useState(null)
  const [confirm, setConf]  = useState(null)
  const [saving, setSave]   = useState(false)
  const BLANK_FAQ = { question:'', answer:'', sort_order:0 }

  useEffect(() => { contentApi.getFaq().then(setItems).finally(()=>setLoad(false)) }, [])

  const handleSave = async e => {
    e.preventDefault(); setSave(true)
    try {
      const payload = { question:modal.question, answer:modal.answer, sort_order:Number(modal.sort_order||0) }
      const saved = modal.id ? await contentApi.updateFaq(modal.id, payload) : await contentApi.createFaq(payload)
      setItems(it => modal.id ? it.map(i=>i.id===saved.id?saved:i) : [...it, saved])
      setModal(null); showToast(modal.id?'FAQ updated!':'FAQ added!')
    } catch(err) { showToast('Failed: '+err.message,'error') }
    finally { setSave(false) }
  }

  const handleDelete = async id => {
    try { await contentApi.removeFaq(id); setItems(it=>it.filter(i=>i.id!==id)); setConf(null); showToast('Deleted.') }
    catch(err) { showToast('Failed: '+err.message,'error') }
  }

  return (
    <div>
      {confirm && <Confirm msg="Delete this FAQ?" onYes={()=>handleDelete(confirm)} onNo={()=>setConf(null)}/>}
      {modal && (
        <div onClick={()=>setModal(null)} style={{ position:'fixed', inset:0, background:'rgba(0,0,0,.55)', zIndex:1000, display:'flex', alignItems:'center', justifyContent:'center', padding:24 }}>
          <div onClick={e=>e.stopPropagation()} style={{ background:'var(--bg)', borderRadius:8, width:'100%', maxWidth:520, border:'1px solid var(--sf2)', boxShadow:'0 32px 80px rgba(0,0,0,.3)' }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'18px 24px', borderBottom:'1px solid var(--sf2)' }}>
              <h3 style={{ fontFamily:'"Cormorant Garamond",serif', fontSize:'1.3rem', fontWeight:500 }}>{modal.id?'Edit':'Add'} FAQ</h3>
              <button onClick={()=>setModal(null)} style={{ background:'none', border:'none', fontSize:'1.4rem', cursor:'pointer', color:'var(--lt)' }}>×</button>
            </div>
            <form onSubmit={handleSave} style={{ padding:24, display:'flex', flexDirection:'column', gap:14 }}>
              <div><label style={lbl}>QUESTION *</label><input style={inp} required value={modal.question} onChange={e=>setModal(m=>({...m,question:e.target.value}))}/></div>
              <div><label style={lbl}>ANSWER *</label><textarea style={{ ...inp, resize:'vertical', minHeight:100 }} required value={modal.answer} onChange={e=>setModal(m=>({...m,answer:e.target.value}))}/></div>
              <div style={{ display:'flex', gap:10, justifyContent:'flex-end' }}>
                <button type="button" onClick={()=>setModal(null)} style={{ padding:'10px 20px', background:'var(--sf)', border:'1px solid var(--sf2)', borderRadius:3, cursor:'pointer', fontSize:'.87rem' }}>Cancel</button>
                <button type="submit" disabled={saving} style={{ padding:'10px 24px', background:'var(--ac)', color:'white', border:'none', borderRadius:3, cursor:'pointer', fontSize:'.87rem', fontWeight:500 }}>{saving?'Saving…':modal.id?'Save':'Add FAQ'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
      <div style={{ display:'flex', justifyContent:'flex-end', marginBottom:14 }}>
        <button onClick={()=>setModal(BLANK_FAQ)} style={{ padding:'9px 20px', background:'var(--ac)', color:'white', border:'none', borderRadius:2, cursor:'pointer', fontSize:'.83rem', fontWeight:500 }}>+ Add FAQ</button>
      </div>
      {loading ? <p style={{ color:'var(--lt)' }}>Loading…</p> : (
        <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
          {items.map(item => (
            <div key={item.id} style={{ background:'var(--sf)', border:'1px solid var(--sf2)', borderRadius:6, padding:'14px 18px', display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap:14 }}>
              <div style={{ flex:1 }}>
                <div style={{ fontWeight:500, fontSize:'.9rem', marginBottom:4, color:'var(--dk)' }}>{item.question}</div>
                <div style={{ fontSize:'.82rem', color:'var(--lt)', lineHeight:1.5 }}>{item.answer.slice(0,100)}…</div>
              </div>
              <div style={{ display:'flex', gap:6, flexShrink:0 }}>
                <button onClick={()=>setModal(item)} style={{ padding:'5px 12px', background:'var(--ac)', color:'white', border:'none', borderRadius:3, cursor:'pointer', fontSize:'.78rem' }}>Edit</button>
                <button onClick={()=>setConf(item.id)} style={{ padding:'5px 12px', background:'#FEE2E2', color:'#991B1B', border:'none', borderRadius:3, cursor:'pointer', fontSize:'.78rem' }}>Del</button>
              </div>
            </div>
          ))}
          {items.length===0 && <p style={{ color:'var(--lt)', textAlign:'center', padding:24 }}>No FAQ items yet.</p>}
        </div>
      )}
    </div>
  )
}

export default function AdminContent() {
  const [tab, setTab] = useState('process')
  const [toast, setToast] = useState(null)
  const showToast = (msg, type='success') => { setToast({msg,type}); setTimeout(()=>setToast(null),3200) }

  return (
    <div style={{ padding:'clamp(20px,4vw,40px)', background:'var(--bg)', minHeight:'100vh' }}>
      {toast && <Toast msg={toast.msg} type={toast.type} onClose={()=>setToast(null)}/>}
      <div style={{ marginBottom:28 }}>
        <h1 style={{ fontFamily:'"Cormorant Garamond",serif', fontSize:'clamp(1.6rem,3vw,2.2rem)', fontWeight:400 }}>Content</h1>
        <p style={{ color:'var(--lt)', fontSize:'.83rem', marginTop:2 }}>Manage process steps and FAQ items shown on the site.</p>
      </div>
      <div style={{ display:'flex', gap:0, borderBottom:'1px solid var(--sf2)', marginBottom:24 }}>
        {[['process','Process Steps'],['faq','FAQ']].map(([key,label])=>(
          <button key={key} onClick={()=>setTab(key)}
            style={{ padding:'11px 20px', background:'none', border:'none', borderBottom:`2px solid ${tab===key?'var(--ac)':'transparent'}`, fontSize:'.875rem', color:tab===key?'var(--ac)':'var(--md)', fontWeight:tab===key?500:400, cursor:'pointer', transition:'color .2s,border-color .2s' }}>
            {label}
          </button>
        ))}
      </div>
      {tab==='process' ? <ProcessPanel showToast={showToast}/> : <FaqPanel showToast={showToast}/>}
    </div>
  )
}
