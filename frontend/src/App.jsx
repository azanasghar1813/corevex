import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';
import OrbLoader from './components/OrbLoader';
import FloatingWhatsApp from './components/FloatingWhatsApp';

// Pages
import Home from './pages/Home';
import ProductDetails from './pages/ProductDetails';
import About from './pages/About';
import Work from './pages/Work';
import Contact from './pages/Contact';
import Privacy from './pages/Privacy';
import Terms from './pages/Terms';
import DemoPortal from './pages/DemoPortal';
import NotFound from './pages/NotFound';

export default function App() {
  return (
    <div className="min-h-screen bg-[#05070e] text-white flex flex-col selection:bg-blue-600 selection:text-white">
      {/* Signature Orb Loader & Split Screen Reveal */}
      <OrbLoader />

      {/* Auto Scroll to Top on Navigation */}
      <ScrollToTop />

      {/* Global Navbar */}
      <Navbar />

      {/* Page Routing */}
      <main className="flex-grow">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/solutions" element={<Navigate to="/work" replace />} />
          <Route path="/solutions/:slug" element={<ProductDetails />} />
          <Route path="/products" element={<Navigate to="/work" replace />} />
          <Route path="/products/:slug" element={<ProductDetails />} />
          <Route path="/work" element={<Work />} />
          <Route path="/demos" element={<DemoPortal />} />
          <Route path="/demo-portal" element={<Navigate to="/demos" replace />} />
          <Route path="/portfolio" element={<Work />} />
          <Route path="/services" element={<Navigate to="/work" replace />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      {/* Global Footer */}
      <Footer />

      {/* Floating WhatsApp Chat Button */}
      <FloatingWhatsApp />
    </div>
  );
}
