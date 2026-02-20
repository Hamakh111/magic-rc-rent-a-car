import React, { useState, useEffect, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Globe } from 'lucide-react';
import { TRANSLATIONS } from '../constants';
import { Language } from '../types';
import Logo from './Logo';

interface NavbarProps {
  lang: Language;
  setLang: (lang: Language) => void;
}

const Navbar: React.FC<NavbarProps> = ({ lang, setLang }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const t = TRANSLATIONS[lang].nav;
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close menu on route change
  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  // Prevent body scroll when mobile menu is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  const isActive = (path: string) => location.pathname === path;

  const toggleLang = useCallback(() => {
    setLang(lang === 'fr' ? 'ar' : 'fr');
    setIsOpen(false);
  }, [lang, setLang]);

  const closeMenu = useCallback(() => setIsOpen(false), []);

  const navLinks = [
    { to: '/', label: t.home },
    { to: '/cars', label: t.cars },
    { to: '/pricing', label: t.pricing },
    { to: '/reservation', label: t.reservation },
    { to: '/about', label: t.about },
    { to: '/contact', label: t.contact },
  ];

  return (
    <>
      <nav
        className={`fixed w-full z-50 top-10 transition-all duration-500 ${scrolled ? 'bg-white/80 backdrop-blur-xl shadow-[0_4px_30px_rgba(0,0,0,0.08)] border-b border-gray-100/50' : 'bg-white border-b border-gray-100'}`}
        role="navigation"
        aria-label="Main navigation"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 md:h-20">

            {/* Brand Identity */}
            <Link to="/" className="flex items-center gap-3 group" onClick={closeMenu}>
              <Logo variant="dark" />
            </Link>

            {/* Desktop Menu */}
            <div className="hidden md:block">
              <div className="ml-10 flex items-baseline space-x-6 rtl:space-x-reverse">
                {navLinks.map(link => (
                  <Link
                    key={link.to}
                    to={link.to}
                    className={`relative px-3 py-2 rounded-lg text-sm font-medium transition-all duration-300 ${isActive(link.to) ? 'text-magic-burgundy font-bold bg-magic-burgundy/5' : 'text-gray-700 hover:text-magic-burgundy hover:bg-gray-50'}`}
                  >
                    {link.label}
                    {/* Active indicator dot */}
                    {isActive(link.to) && (
                      <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full gradient-burgundy"></span>
                    )}
                  </Link>
                ))}

                <button
                  onClick={toggleLang}
                  className="flex items-center gap-1.5 text-black hover:text-magic-burgundy transition-all border border-gray-200 px-3 py-1.5 rounded-full bg-gray-50 hover:bg-white hover:shadow-md hover:border-magic-burgundy/30 group"
                  aria-label={`Switch language to ${lang === 'fr' ? 'Arabic' : 'French'}`}
                >
                  <Globe size={14} className="group-hover:rotate-180 transition-transform duration-500" />
                  <span className="uppercase text-xs font-bold">{lang}</span>
                </button>
              </div>
            </div>

            {/* Mobile menu button */}
            <div className="md:hidden">
              <button
                onClick={() => setIsOpen(!isOpen)}
                className="inline-flex items-center justify-center w-11 h-11 rounded-xl text-black hover:text-magic-burgundy hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-magic-burgundy transition-colors"
                aria-expanded={isOpen}
                aria-label={isOpen ? 'Close menu' : 'Open menu'}
              >
                {isOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        <div
          className={`md:hidden fixed inset-0 top-[calc(40px+64px)] bg-white/95 backdrop-blur-xl z-40 transition-all duration-300 ${isOpen
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 -translate-y-4 pointer-events-none'
            }`}
          style={{ height: isOpen ? 'calc(100dvh - 104px)' : '0', overflow: 'auto' }}
        >
          <div className="px-4 py-4 space-y-1">
            {navLinks.map((link, index) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={closeMenu}
                className={`${isActive(link.to) ? 'text-magic-burgundy font-bold bg-magic-burgundy/5' : 'text-gray-700 hover:text-magic-burgundy'} block px-4 py-3.5 rounded-xl text-base font-medium transition-all active:bg-gray-100`}
                style={{ animationDelay: `${index * 50}ms` }}
              >
                {link.label}
              </Link>
            ))}

            <div className="border-t border-gray-100 mt-3 pt-3">
              <button
                onClick={toggleLang}
                className="w-full text-left flex items-center gap-3 text-magic-burgundy px-4 py-3.5 rounded-xl text-base font-bold uppercase active:bg-gray-100"
                aria-label={`Switch language to ${lang === 'fr' ? 'Arabic' : 'French'}`}
              >
                <Globe size={20} />
                Switch Language ({lang === 'fr' ? 'AR' : 'FR'})
              </button>
            </div>

            {/* Quick CTA */}
            <div className="pt-4 pb-8">
              <Link
                to="/reservation"
                onClick={closeMenu}
                className="block w-full text-center gradient-burgundy text-white font-bold py-4 rounded-xl uppercase tracking-wider shadow-lg active:scale-95 transform transition-transform btn-premium"
              >
                {t.reservation || 'Book Now'}
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile overlay backdrop */}
      {isOpen && (
        <div
          className="md:hidden fixed inset-0 bg-black/20 backdrop-blur-sm z-30"
          onClick={closeMenu}
          aria-hidden="true"
        />
      )}
    </>
  );
};

export default Navbar;