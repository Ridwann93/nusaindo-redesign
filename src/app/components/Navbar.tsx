"use client";

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Menu, X } from 'lucide-react';

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const isManualScrolling = useRef(false);

  useEffect(() => {
    const sectionIds = ['home', 'consultant', 'products', 'portfolio', 'about', 'contact'];
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
      if (window.scrollY < 50 && !isManualScrolling.current) {
        setActiveSection('home');
      }
    };

    const observerOptions = { root: null, rootMargin: '-15% 0px -65% 0px', threshold: 0 };
    const observerCallback = (entries: IntersectionObserverEntry[]) => {
      if (isManualScrolling.current) return;
      entries.forEach((entry) => {
        if (entry.isIntersecting) setActiveSection(entry.target.id);
      });
    };

    const observer = new IntersectionObserver(observerCallback, observerOptions);
    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    window.addEventListener('scroll', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      observer.disconnect();
    };
  }, []);

  const handleScrollClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    setActiveSection(id);
    setIsMenuOpen(false);
    isManualScrolling.current = true;

    const element = document.getElementById(id);
    if (element) {
      const offset = 80;
      const elementPosition = element.getBoundingClientRect().top + window.scrollY;
      const offsetPosition = elementPosition - offset;
      window.scrollTo({ top: id === 'home' ? 0 : offsetPosition, behavior: 'smooth' });
      window.history.pushState(null, '', id === 'home' ? '/' : `#${id}`);
      setTimeout(() => { isManualScrolling.current = false; }, 1000); 
    }
  };

  const navLinks = [
    { id: 'home', label: 'Home' },
    { id: 'consultant', label: 'Consultant' },
    { id: 'products', label: 'Product' },
    { id: 'portfolio', label: 'Portfolio' },
    { id: 'about', label: 'About' },
    { id: 'contact', label: 'Contact' },
  ];

  return (
    <>
      {/* 1. NAVBAR UTAMA */}
      <nav className={`
        fixed top-0 w-full z-[200] transition-all duration-500 flex items-center
        ${isScrolled || isMenuOpen 
          ? "bg-white/95 backdrop-blur-md py-4 border-b border-gray-100 shadow-sm" 
          : "bg-transparent py-8 border-b border-transparent"}
      `}>
        
        <div className="flex items-center justify-between w-full px-6 md:px-10 relative">
          
          {/* LOGO - Kita beri z-[210] agar selalu di atas overlay */}
          <Link href="/" onClick={(e) => handleScrollClick(e, 'home')} className="z-[210] relative">
            <Image 
              src="/LogoNusa.png" 
              alt="Logo" 
              width={180} 
              height={50} 
              className="object-contain cursor-pointer h-8 md:h-12 w-auto"
              priority 
            />
          </Link>

          {/* MENU DESKTOP */}
          <div className="absolute left-1/2 -translate-x-1/2 hidden md:flex gap-10 text-sm uppercase tracking-[0.2em] font-medium select-none">
            {navLinks.map((link) => (
              <Link 
                key={link.id}
                href={link.id === 'home' ? '/' : `#${link.id}`} 
                onClick={(e) => handleScrollClick(e, link.id)} 
                className={`transition-all duration-300 pb-1 border-b-2 ${
                  activeSection === link.id 
                    ? "text-yellow-500 border-yellow-500 font-bold" 
                    : "text-gray-500 border-transparent hover:text-yellow-500"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* TOMBOL HAMBURGER / X - Kita beri z-[210] agar selalu di atas overlay */}
          <button 
            className="md:hidden z-[210] relative p-2" 
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? (
              <X size={32} className="text-black stroke-[2.5px]" />
            ) : (
              <Menu size={32} className="text-black" />
            )}
          </button>
        </div>
      </nav>

      {/* 2. MENU MOBILE OVERLAY - Kita beri z-[150] agar di bawah logo & tombol X */}
      <div className={`
        fixed inset-0 bg-white z-[150] flex flex-col items-center justify-center gap-8 
        transition-all duration-500 ease-in-out md:hidden
        ${isMenuOpen 
          ? "opacity-100 translate-y-0 pointer-events-auto" 
          : "opacity-0 -translate-y-full pointer-events-none"}
      `}>
        {navLinks.map((link) => (
          <Link 
            key={link.id}
            href={`#${link.id}`} 
            onClick={(e) => {
              handleScrollClick(e, link.id);
              setIsMenuOpen(false);
            }}
            className={`text-2xl uppercase tracking-widest font-bold transition-colors ${
              activeSection === link.id ? "text-yellow-500" : "text-gray-800"
            }`}
          >
            {link.label}
          </Link>
        ))}
      </div>
    </>
  );
}