import React from 'react';
import { COMPANY_INFO, TRANSLATIONS } from '../constants';
import { Language } from '../types';
import { Phone, Mail, MapPin, Facebook, Instagram, Video, ChevronRight, Lock, ShieldCheck } from 'lucide-react';
import OptimizedImage from './OptimizedImage';
import Newsletter from './Newsletter';
import { Link } from 'react-router-dom';
import Logo from './Logo';

interface FooterProps {
  lang: Language;
}

const Footer: React.FC<FooterProps> = ({ lang }) => {
  const t = TRANSLATIONS[lang];

  return (
    <footer className="bg-white border-t border-gray-200 relative overflow-hidden">
      {/* Top gradient strip */}
      <div className="h-1 gradient-burgundy w-full"></div>

      <div className="pt-16 pb-24 md:pb-12 text-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
            {/* Brand & Socials */}
            <div className="space-y-6 col-span-1 md:col-span-1">
              <Link to="/" className="block">
                <Logo variant="dark" />
              </Link>
              <p className="text-gray-500 text-sm leading-relaxed">
                {lang === 'fr'
                  ? "Votre partenaire de confiance pour la location de voitures à Tunis. Qualité, confort et sécurité garantis."
                  : "شريكك الموثوق لتأجير السيارات في تونس. الجودة والراحة والأمان مضمونة."}
              </p>
              <div className="flex space-x-4 rtl:space-x-reverse">
                <a href={COMPANY_INFO.socials.facebook} className="text-gray-400 hover:text-blue-600 transition-all hover:scale-110 transform hover:drop-shadow-lg">
                  <Facebook size={22} />
                </a>
                <a href={COMPANY_INFO.socials.instagram} className="text-gray-400 hover:text-pink-600 transition-all hover:scale-110 transform hover:drop-shadow-lg">
                  <Instagram size={22} />
                </a>
                <a href={COMPANY_INFO.socials.tiktok} className="text-gray-400 hover:text-black transition-all hover:scale-110 transform hover:drop-shadow-lg">
                  <Video size={22} />
                </a>
              </div>
              <Newsletter />
            </div>

            {/* Useful Links */}
            <div className="space-y-6">
              <h3 className="text-lg font-bold text-black border-b-2 border-magic-burgundy w-fit pb-2">{t.footer.links}</h3>
              <ul className="space-y-3 text-sm text-gray-600">
                <li>
                  <Link to="/faq" className="hover:text-magic-burgundy transition-all flex items-center gap-1 group">
                    <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" /> {t.footer.faq}
                  </Link>
                </li>
                <li>
                  <Link to="/terms" className="hover:text-magic-burgundy transition-all flex items-center gap-1 group">
                    <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" /> {t.footer.terms}
                  </Link>
                </li>
                <li>
                  <Link to="/privacy" className="hover:text-magic-burgundy transition-all flex items-center gap-1 group">
                    <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" /> {t.footer.privacy}
                  </Link>
                </li>
                <li>
                  <Link to="/conditions" className="hover:text-magic-burgundy transition-all flex items-center gap-1 group">
                    <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" /> {t.footer.rentalConditions}
                  </Link>
                </li>
                <li>
                  <Link to="/cancellation" className="hover:text-magic-burgundy transition-all flex items-center gap-1 group">
                    <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" /> {t.footer.cancellation}
                  </Link>
                </li>
              </ul>
            </div>

            {/* Quick Contact */}
            <div className="space-y-6">
              <h3 className="text-lg font-bold text-black border-b-2 border-magic-burgundy w-fit pb-2">{t.contact.title}</h3>
              <div className="space-y-4">
                <div className="flex items-center gap-3 text-gray-600 group">
                  <div className="bg-gray-100 p-2.5 rounded-xl group-hover:bg-magic-burgundy group-hover:text-white transition-all duration-300 group-hover:shadow-lg group-hover:shadow-magic-burgundy/20">
                    <Phone size={16} className="flex-shrink-0" />
                  </div>
                  <span className="font-medium">{COMPANY_INFO.phone1}</span>
                </div>
                <div className="flex items-center gap-3 text-gray-600 group">
                  <div className="bg-gray-100 p-2.5 rounded-xl group-hover:bg-magic-burgundy group-hover:text-white transition-all duration-300 group-hover:shadow-lg group-hover:shadow-magic-burgundy/20">
                    <Mail size={16} className="flex-shrink-0" />
                  </div>
                  <span>{COMPANY_INFO.email}</span>
                </div>
                <div className="flex items-start gap-3 text-gray-600 group">
                  <div className="bg-gray-100 p-2.5 rounded-xl group-hover:bg-magic-burgundy group-hover:text-white transition-all duration-300 group-hover:shadow-lg group-hover:shadow-magic-burgundy/20">
                    <MapPin size={16} className="mt-0.5 flex-shrink-0" />
                  </div>
                  <span className="text-sm leading-tight">{COMPANY_INFO.address}</span>
                </div>
              </div>
            </div>

            {/* Map Image */}
            <div className="col-span-1 md:col-span-1">
              <div className="rounded-2xl overflow-hidden shadow-lg border border-gray-100 h-48 relative group">
                <OptimizedImage
                  src="https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&q=80&w=600"
                  alt="Tunis Map Location"
                  className="w-full h-full object-cover opacity-80 group-hover:scale-110 transition-all duration-700"
                  priority={false}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent"></div>
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <span className="text-black font-bold bg-white/90 backdrop-blur-sm px-5 py-2.5 rounded-full shadow-xl text-sm border border-white/50">
                    📍 Tunis, Bab Bhar
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-200 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-gray-500 text-sm">
              &copy; {new Date().getFullYear()} <span className="text-black font-bold">MAGIC RC</span>. {t.footer.rights}
            </p>

            {/* Security Badges */}
            <div className="flex gap-4 opacity-70 hover:opacity-100 transition-all">
              <div className="flex items-center gap-1 text-xs text-gray-500 border border-gray-200 px-3 py-1.5 rounded-full bg-gray-50 hover:border-green-300 transition-colors">
                <Lock size={12} className="text-green-600" /> SSL Secured
              </div>
              <div className="flex items-center gap-1 text-xs text-gray-500 border border-gray-200 px-3 py-1.5 rounded-full bg-gray-50 hover:border-blue-300 transition-colors">
                <ShieldCheck size={12} className="text-blue-600" /> Data Protection
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;