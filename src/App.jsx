import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import Header from './components/Header.jsx'
import Footer from './components/Footer.jsx'
import MobileActionBar from './components/MobileActionBar.jsx'
import ScrollManager from './components/ScrollManager.jsx'
import Home from './pages/Home.jsx'
import Book from './pages/Book.jsx'
import Confirmation from './pages/Confirmation.jsx'
import NotFound from './pages/NotFound.jsx'
import Landing from './pages/Landing.jsx'
import Seo from './components/Seo.jsx'
import { LANDING_PAGES } from './lib/pages'

// The checkout page pulls in Stripe (~1 MB of scripts). Load it only when someone
// reaches /checkout, so the marketing pages don't download it.
const Checkout = lazy(() => import('./pages/Checkout.jsx'));

export default function App() {
  return (
    <>
      <Seo />
      <ScrollManager />
      <Header />
      <main id="main">
        <Routes>
          <Route path="/" element={<Home />} />
          {LANDING_PAGES.map((p) => (
            <Route key={p.path} path={p.path} element={<Landing page={p} />} />
          ))}
          <Route path="/book" element={<Book />} />
          <Route path="/checkout" element={<Suspense fallback={null}><Checkout /></Suspense>} />
          <Route path="/confirmation" element={<Confirmation />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
      <MobileActionBar />
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 4000,
          style: { borderRadius: 0, background: '#080808', color: '#fff', fontWeight: 600 },
          error: { iconTheme: { primary: '#B36BF0', secondary: '#080808' } },
        }}
      />
    </>
  )
}
