"use client";

import Image from 'next/image';
import Navbar from './components/Navbar';
import About from './components/About';
import Consultant from './components/Consultant';
import Link from 'next/link';
import Products from './components/Products';
import Portfolio from './components/Portfolio';
import Contact from './components/Contact';
import Footer from './components/Footer';

export default function Home() {

  // Fungsi navigasi manual agar tidak macet
  const handleLearnMore = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const element = document.getElementById('consultant');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
      // Update hash secara manual tanpa mamicu perilaku lompat browser
      window.history.pushState(null, '', '#consultant');
    }
  };

  return (
    <main className="relative min-h-screen bg-white">
      <Navbar />

      {/* Hero Section */}
      <section id='home' className="relative h-screen w-full flex items-center overflow-hidden">

        <div className="absolute inset-0 z-0">
          <Image
            src="/tes.jpg"
            alt="Background"
            fill
            className="object-cover object-center opacity-12"
            priority
          />
        </div>

        <div className="relative z-10 px-10 md:px-20 w-full pt-20 select-none">
          {/* Ganti bagian h1 di page.tsx */}
          <h1 className="text-black text-3xl sm:text-5xl md:text-8xl font-light leading-[1.2] md:leading-[1.1] tracking-tight">
            Modern <span className="italic font-serif text-yellow-500">IT Governance.</span> <br />
            Smart <span className="italic font-serif text-yellow-500">Investment.</span> <br className="hidden md:block" />
            Just for <span className="italic font-serif">Your Business.</span>
          </h1>

          <div className="mt-8 md:mt-12 flex items-center gap-8">
  <Link 
    href="#consultant" 
    onClick={handleLearnMore}
    className="bg-black text-white px-6 py-3 md:px-8 md:py-4 rounded-full text-sm md:text-md uppercase tracking-widest hover:bg-yellow-500 transition-all duration-300 active:scale-95"
  >
    Learn More
  </Link>
</div>

          
        </div>
      </section>

      <Consultant />
      <Products />
      <Portfolio />
      <About />
      <Contact />
      <Footer />
    </main>
  );
}