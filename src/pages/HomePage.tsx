import type { FC } from 'react'
import Contact from '../components/Contact'
import DedicatedServices from '../components/DedicatedServices'
import DocumentFavicon from '../components/DocumentFavicon'
import FacilitiesOverview from '../components/FacilitiesOverview'
import Footer from '../components/Footer'
import Gallery from '../components/Gallery'
import Hero from '../components/Hero'
import Navbar from '../components/Navbar'
import Services from '../components/Services'
import { SiteDataProvider } from '../context/SiteDataContext'

const HomePage: FC = () => {
  return (
    <SiteDataProvider>
      <DocumentFavicon />
      <div className="relative min-h-dvh overflow-x-hidden bg-page text-primary">
        <div className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,rgba(22,110,54,0.09),transparent_46%),radial-gradient(ellipse_at_bottom_right,rgba(117,187,227,0.08),transparent_42%)]" />
        <Navbar />
        <main>
          <Hero />
          <FacilitiesOverview />
          <Services />
          <DedicatedServices />
          <Gallery />
          <Contact />
        </main>
        <Footer />
      </div>
    </SiteDataProvider>
  )
}

export default HomePage
