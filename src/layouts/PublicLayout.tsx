import type { FC } from 'react'
import { Outlet } from 'react-router-dom'
import DocumentFavicon from '../components/DocumentFavicon'
import Footer from '../components/Footer'
import Navbar from '../components/Navbar'
import { SiteDataProvider } from '../context/SiteDataContext'

const PublicLayout: FC = () => {
  return (
    <SiteDataProvider>
      <DocumentFavicon />
      <div className="relative min-h-dvh overflow-x-hidden bg-page text-primary">
        <div className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,rgba(47,82,52,0.22),transparent_48%),radial-gradient(ellipse_at_bottom_right,rgba(122,188,224,0.1),transparent_42%)]" />
        <Navbar />
        <main>
          <Outlet />
        </main>
        <Footer />
      </div>
    </SiteDataProvider>
  )
}

export default PublicLayout
