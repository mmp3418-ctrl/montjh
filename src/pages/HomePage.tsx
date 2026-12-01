import type { FC } from 'react'
import Amenities from '../components/Amenities'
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
        <div className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,rgba(47,82,52,0.22),transparent_48%),radial-gradient(ellipse_at_bottom_right,rgba(122,188,224,0.1),transparent_42%)]" />
        <Navbar />
        <main>
          <Hero />
          <FacilitiesOverview />
          <Services />
          <Amenities />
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
