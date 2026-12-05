import { createContext, useContext, useState, useEffect } from 'react'
import { settingsApi } from '../services/api'

export const DEFAULTS = {
  phone:          '+91 98765 43210',
  whatsapp:       '919876543210',
  email:          'hello@aravinteriors.com',
  address:        '12/4, 100 Feet Road, Indiranagar, Bangalore — 560038',
  hours:          'Mon–Sat, 10 am – 7 pm',
  instagram_url:  'https://instagram.com',
  facebook_url:   'https://facebook.com',
  stat_homes:     '2,400+',
  stat_days:      '45 Days',
  stat_warranty:  '10yr',
  about_story_1:  "Arav Interiors was founded in Bangalore by a team who believed good interiors shouldn't require a long waiting list or a willingness to compromise.",
  about_story_2:  'Eight years and 2,400 homes later, we still start every project the same way: by listening to your life first, budget second.',
}

const SettingsCtx = createContext(DEFAULTS)

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULTS)

  useEffect(() => {
    settingsApi.get()
      .then(data => setSettings(prev => ({ ...prev, ...data })))
      .catch(() => {})   // keep defaults silently if API unreachable
  }, [])

  return (
    <SettingsCtx.Provider value={settings}>
      {children}
    </SettingsCtx.Provider>
  )
}

/** Use anywhere in the public site — always returns current DB values */
export const useSettings = () => useContext(SettingsCtx)

/** Build a WhatsApp href from the stored number */
export const waHref = (number, msg = "Hi Arav Interiors! I'd like to enquire about interior design services in Bangalore.") =>
  `https://wa.me/${number}?text=${encodeURIComponent(msg)}`
