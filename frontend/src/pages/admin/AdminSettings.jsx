import { useState, useEffect } from 'react'
import { settingsApi } from '../../services/api'

function Toast({ msg, type='success', onClose }) {
  return <div style={{ position:'fixed', bottom:28, right:28, zIndex:9999, background:type==='success'?'#D1FAE5':'#FEE2E2', color:type==='success'?'#065F46':'#991B1B', padding:'13px 20px', borderRadius:6, fontSize:'.87rem', fontWeight:500, boxShadow:'0 8px 32px rgba(0,0,0,.14)', display:'flex', gap:12, alignItems:'center' }}>{msg}<button onClick={onClose} style={{background:'none',border:'none',cursor:'pointer',fontSize:'1.1rem'}}>×</button></div>
}

const FIELDS = [
  { section: 'Contact Info', fields: [
    { key:'phone',   label:'Phone Number',   placeholder:'+91 98765 43210', type:'text' },
    { key:'whatsapp',label:'WhatsApp Number', placeholder:'919876543210 (no + or spaces)', type:'text' },
    { key:'email',   label:'Business Email',  placeholder:'hello@aravinteriors.com', type:'email' },
    { key:'address', label:'Studio Address',  placeholder:'Full address…', type:'textarea' },
    { key:'hours',   label:'Working Hours',   placeholder:'Mon–Sat, 10 am – 7 pm', type:'text' },
  ]},
  { section: 'Social Links', fields: [
    { key:'instagram_url', label:'Instagram URL', placeholder:'https://instagram.com/aravinteriors', type:'url' },
    { key:'facebook_url',  label:'Facebook URL',  placeholder:'https://facebook.com/aravinteriors', type:'url' },
  ]},
  { section: 'Hero Stats', fields: [
    { key:'stat_homes',    label:'Homes Stat',    placeholder:'2,400+', type:'text' },
    { key:'stat_days',     label:'Days Stat',     placeholder:'45 Days', type:'text' },
    { key:'stat_warranty', label:'Warranty Stat', placeholder:'10yr', type:'text' },
  ]},
  { section: 'About Page Story', fields: [
    { key:'about_story_1', label:'Paragraph 1', placeholder:'First paragraph of your story…', type:'textarea' },
    { key:'about_story_2', label:'Paragraph 2', placeholder:'Second paragraph of your story…', type:'textarea' },
  ]},
]

export default function AdminSettings() {
  const [values, setValues] = useState({})
  const [loading, setLoad]  = useState(true)
  const [saving, setSave]   = useState(false)
  const [toast, setToast]   = useState(null)
  const showToast = (msg, type='success') => { setToast({msg,type}); setTimeout(()=>setToast(null),3200) }

  useEffect(() => {
    settingsApi.get()
      .then(data => setValues(data || {}))
      .catch(() => showToast('Failed to load settings', 'error'))
      .finally(() => setLoad(false))
  }, [])

  const handleSave = async e => {
    e.preventDefault(); setSave(true)
    try {
      const items = Object.entries(values).map(([key, value]) => ({ key, value }))
      await settingsApi.update(items)
      showToast('Settings saved!')
    } catch (err) {
      showToast('Save failed: ' + err.message, 'error')
    } finally { setSave(false) }
  }

  const ch = key => e => setValues(v => ({ ...v, [key]: e.target.value }))

  const baseInp = {
    width: '100%', padding: '10px 12px',
    border: '1.5px solid var(--sf2)', borderRadius: 3,
    fontSize: '.88rem', background: 'var(--bg)', color: 'var(--dk)', outline: 'none',
    transition: 'border-color .2s',
  }

  if (loading) return (
    <div style={{ padding:'clamp(20px,4vw,40px)', background:'var(--bg)', minHeight:'100vh' }}>
      <p style={{ color:'var(--lt)' }}>Loading settings…</p>
    </div>
  )

  return (
    <div style={{ padding:'clamp(20px,4vw,40px)', background:'var(--bg)', minHeight:'100vh' }}>
      {toast && <Toast msg={toast.msg} type={toast.type} onClose={()=>setToast(null)}/>}

      <div style={{ marginBottom:28 }}>
        <h1 style={{ fontFamily:'"Cormorant Garamond",serif', fontSize:'clamp(1.6rem,3vw,2.2rem)', fontWeight:400 }}>Site Settings</h1>
        <p style={{ color:'var(--lt)', fontSize:'.83rem', marginTop:2 }}>Changes here update live on the site.</p>
      </div>

      <form onSubmit={handleSave} style={{ maxWidth:720 }}>
        {FIELDS.map(({ section, fields }) => (
          <div key={section} style={{ marginBottom:36 }}>
            <h2 style={{ fontFamily:'"Cormorant Garamond",serif', fontSize:'1.3rem', fontWeight:500, marginBottom:4 }}>{section}</h2>
            <div style={{ width:40, height:2, background:'var(--ac)', marginBottom:20 }}/>
            <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
              {fields.map(({ key, label, placeholder, type }) => (
                <div key={key}>
                  <label style={{ display:'block', fontSize:'.74rem', fontWeight:500, color:'var(--md)', marginBottom:6, letterSpacing:'.04em' }}>
                    {label.toUpperCase()}
                  </label>
                  {type === 'textarea' ? (
                    <textarea
                      value={values[key] || ''}
                      onChange={ch(key)}
                      placeholder={placeholder}
                      rows={3}
                      style={{ ...baseInp, resize:'vertical', minHeight:80 }}
                      onFocus={e=>e.target.style.borderColor='var(--ac)'}
                      onBlur={e=>e.target.style.borderColor='var(--sf2)'}
                    />
                  ) : (
                    <input
                      type={type}
                      value={values[key] || ''}
                      onChange={ch(key)}
                      placeholder={placeholder}
                      style={baseInp}
                      onFocus={e=>e.target.style.borderColor='var(--ac)'}
                      onBlur={e=>e.target.style.borderColor='var(--sf2)'}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}

        <div style={{ position:'sticky', bottom:0, background:'var(--bg)', padding:'16px 0', borderTop:'1px solid var(--sf2)', display:'flex', gap:12, alignItems:'center' }}>
          <button type="submit" disabled={saving}
            style={{ padding:'12px 32px', background:'var(--ac)', color:'white', border:'none', borderRadius:2, cursor:'pointer', fontSize:'.9rem', fontWeight:500, opacity: saving ? .6 : 1 }}>
            {saving ? 'Saving…' : 'Save Settings'}
          </button>
          <span style={{ fontSize:'.8rem', color:'var(--lt)' }}>Changes apply immediately on the viewer site.</span>
        </div>
      </form>
    </div>
  )
}
