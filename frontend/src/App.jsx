import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { lazy, Suspense } from 'react'
import { AuthProvider, useAuth }         from './context/AuthContext'
import { SettingsProvider }              from './context/SettingsContext'
import Navbar         from './components/Navbar'
import Footer         from './components/Footer'
import WABtn          from './components/WABtn'
import ScrollToTop    from './components/ScrollToTop'
import ScrollProgress from './components/ScrollProgress'
import BackToTop      from './components/BackToTop'
import { useTheme }   from './hooks/useTheme'

const Home      = lazy(() => import('./pages/Home'))
const Portfolio = lazy(() => import('./pages/Portfolio'))
const Spaces    = lazy(() => import('./pages/Spaces'))
const Process   = lazy(() => import('./pages/Process'))
const About     = lazy(() => import('./pages/About'))
const Contact   = lazy(() => import('./pages/Contact'))
const NotFound  = lazy(() => import('./pages/NotFound'))

const AdminLogin        = lazy(() => import('./pages/admin/AdminLogin'))
const AdminLayout       = lazy(() => import('./pages/admin/AdminLayout'))
const AdminDashboard    = lazy(() => import('./pages/admin/AdminDashboard'))
const AdminProjects     = lazy(() => import('./pages/admin/AdminProjects'))
const AdminRooms        = lazy(() => import('./pages/admin/AdminRooms'))
const AdminTestimonials = lazy(() => import('./pages/admin/AdminTestimonials'))
const AdminContent      = lazy(() => import('./pages/admin/AdminContent'))
const AdminSettings     = lazy(() => import('./pages/admin/AdminSettings'))

function PageLoader() {
  return (
    <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: 32, height: 32, border: '2px solid var(--sf2)', borderTopColor: 'var(--ac)', borderRadius: '50%', animation: 'spin .7s linear infinite' }}/>
    </div>
  )
}

function RequireAuth({ children }) {
  const { user, loading } = useAuth()
  const location = useLocation()
  if (loading) return <PageLoader />
  if (!user)   return <Navigate to="/login" state={{ from: location }} replace />
  return children
}

function RedirectIfAuth({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <PageLoader />
  if (user)    return <Navigate to="/admin" replace />
  return children
}

/** Public viewer — wrapped in SettingsProvider so all pages see live DB settings */
function PublicLayout() {
  const { dark, toggle } = useTheme()
  const location = useLocation()
  return (
    <SettingsProvider>
      <ScrollToTop />
      <ScrollProgress />
      <Navbar dark={dark} toggleDark={toggle} />
      <WABtn />
      <Suspense fallback={<PageLoader />}>
        <div key={location.pathname} style={{ animation: 'pageIn .35s cubic-bezier(.16,1,.3,1)' }}>
          <Routes>
            <Route path="/"          element={<Home />} />
            <Route path="/portfolio" element={<Portfolio />} />
            <Route path="/spaces"    element={<Spaces />} />
            <Route path="/process"   element={<Process />} />
            <Route path="/about"     element={<About />} />
            <Route path="/contact"   element={<Contact />} />
            <Route path="*"          element={<NotFound />} />
          </Routes>
        </div>
      </Suspense>
      <Footer />
      <BackToTop />
    </SettingsProvider>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/login" element={<RedirectIfAuth><AdminLogin /></RedirectIfAuth>}/>
          <Route path="/admin" element={<RequireAuth><AdminLayout /></RequireAuth>}>
            <Route index                element={<AdminDashboard />} />
            <Route path="projects"      element={<AdminProjects />} />
            <Route path="rooms"         element={<AdminRooms />} />
            <Route path="testimonials"  element={<AdminTestimonials />} />
            <Route path="content"       element={<AdminContent />} />
            <Route path="settings"      element={<AdminSettings />} />
          </Route>
          <Route path="/*" element={<PublicLayout />} />
        </Routes>
      </Suspense>
    </AuthProvider>
  )
}
