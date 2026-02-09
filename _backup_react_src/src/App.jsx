import { useState } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Brands from './components/Brands';
import Products from './components/Products';
import Partners from './components/Partners';
import Contact from './components/Contact';
import './App.css';

function App() {
  const [activeBrandId, setActiveBrandId] = useState(null);

  const handleBrandSelect = (brandId) => {
    setActiveBrandId(brandId);
    // Optional: scroll to products section logic here
    const productsSection = document.getElementById('products-section');
    if (productsSection && window.innerWidth > 768) {
      // Only scroll on desktop/tablet, disable on mobile to keep context
      const headerOffset = 80;
      const elementPosition = productsSection.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth"
      });
    }
  };

  return (
    <div className="app">
      <Navbar />
      <Hero />
      <div id="about-section">
        <About />
      </div>
      <div id="brands-section">
        <Brands onBrandSelect={handleBrandSelect} activeBrandId={activeBrandId} />
      </div>
      <div id="products-section">
        <Products activeBrandId={activeBrandId} />
      </div>
      <Partners />
      <div id="contact-section">
        <Contact />
      </div>
    </div>
  );
}

export default App;
