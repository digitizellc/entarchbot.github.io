import LandingNav from '../components/landing/LandingNav';
import Hero from '../components/landing/Hero';
import Logos from '../components/landing/Logos';
import Features from '../components/landing/Features';
import HowItWorks from '../components/landing/HowItWorks';
import ArchitectureDiagram from '../components/landing/ArchitectureDiagram';
import Stats from '../components/landing/Stats';
import Testimonials from '../components/landing/Testimonials';
import Pricing from '../components/landing/Pricing';
import CtaSection from '../components/landing/CtaSection';
import Footer from '../components/landing/Footer';

export default function Landing() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-bg">
      <LandingNav />
      <Hero />
      <Logos />
      <Features />
      <HowItWorks />
      <ArchitectureDiagram />
      <Stats />
      <Testimonials />
      <Pricing />
      <CtaSection />
      <Footer />
    </div>
  );
}
