import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle, Shield, Clock, Zap, Star, ChevronRight, ShieldCheck, ThumbsUp, Instagram, Facebook, Video, Users, Trophy } from 'lucide-react';
import { TRANSLATIONS, TESTIMONIALS, CARS, COMPANY_INFO } from '../constants';
import { Language } from '../types';
import SEO from '../components/SEO';
import OptimizedImage from '../components/OptimizedImage';
import TrustBadges from '../components/TrustBadges';
import CarCard from '../components/CarCard';

interface HomeProps {
  lang: Language;
}

const Home: React.FC<HomeProps> = ({ lang }) => {
  const t = TRANSLATIONS[lang];
  const featuredCars = CARS.slice(0, 3); // Show top 3 cars

  return (
    <div className="min-h-screen bg-gray-50/50">
      <SEO
        title={t.seo.homeTitle}
        description={t.seo.homeDesc}
        keywords={t.seo.homeKeywords}
        lang={lang}
      />

      {/* Hero Section - Premium Design */}
      <section className="relative min-h-[100dvh] flex items-center justify-center overflow-hidden">
        {/* Background Image with Parallax-like feel */}
        <div className="absolute inset-0 z-0">
          <OptimizedImage
            src="https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&q=80&w=1920"
            alt="Location voiture Tunis - Luxury Car Rental"
            className="w-full h-full object-cover scale-105 animate-[float_20s_infinite_alternate]"
            priority={true}
          />
          {/* Cinematic Overlay */}
          <div className="absolute inset-0 bg-black/30"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/60 opacity-90"></div>
          <div className="absolute inset-0 bg-gradient-to-r from-black/50 to-transparent"></div>
        </div>

        {/* Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 text-center text-white mt-10">
          {/* Floating Badge */}
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/20 px-4 py-1.5 rounded-full mb-8 animate-fade-in-up">
            <span className="animate-sparkle text-magic-gold">✦</span>
            <span className="text-sm font-medium uppercase tracking-widest text-shadow-sm">
              {lang === 'fr' ? 'Service Premium depuis 2020' : 'خدمة متميزة منذ 2020'}
            </span>
          </div>

          <h1 className="text-5xl md:text-7xl lg:text-8xl font-heading font-extrabold mb-8 tracking-tight animate-fade-in-up delay-[100ms] drop-shadow-lg leading-tight">
            {t.hero.title}
          </h1>

          <p className="text-xl md:text-2xl text-gray-200 mb-12 font-light max-w-2xl mx-auto animate-fade-in-up delay-[200ms] leading-relaxed">
            {t.hero.subtitle}
          </p>

          <div className="flex flex-col sm:flex-row gap-6 justify-center animate-fade-in-up delay-[300ms]">
            <Link
              to="/reservation"
              className="btn-premium gradient-burgundy text-white font-bold py-4 px-10 rounded-full transition-all shadow-xl hover:shadow-magic-burgundy/40 uppercase tracking-widest text-sm flex items-center justify-center gap-2 group"
            >
              {t.hero.ctaMain}
              <ChevronRight className="group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              to="/cars"
              className="btn-outline-premium bg-white/5 backdrop-blur-sm border border-white/30 hover:bg-white hover:text-black text-white font-bold py-4 px-10 rounded-full transition-all uppercase tracking-widest text-sm"
            >
              {t.hero.ctaSec}
            </Link>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 animate-scroll-indicator text-white/70 flex flex-col items-center gap-2">
          <span className="text-[10px] uppercase tracking-[0.2em]">Scroll</span>
          <div className="w-[1px] h-12 bg-gradient-to-b from-white to-transparent"></div>
        </div>
      </section>

      {/* Stats Bar - New Section */}
      <section className="relative z-20 -mt-8 mx-4 md:mx-auto max-w-6xl">
        <div className="bg-white rounded-2xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.1)] p-8 md:p-12 mb-12 border border-gray-100 grid grid-cols-2 md:grid-cols-4 gap-8 divide-x divide-gray-100">
          <div className="text-center stats-card">
            <div className="text-3xl font-bold gradient-text mb-1">50+</div>
            <div className="text-xs text-gray-500 uppercase tracking-wider font-bold">Vehicles</div>
          </div>
          <div className="text-center stats-card">
            <div className="text-3xl font-bold gradient-text mb-1">5k+</div>
            <div className="text-xs text-gray-500 uppercase tracking-wider font-bold">Clients</div>
          </div>
          <div className="text-center stats-card">
            <div className="text-3xl font-bold gradient-text mb-1">98%</div>
            <div className="text-xs text-gray-500 uppercase tracking-wider font-bold">Satisfaction</div>
          </div>
          <div className="text-center stats-card">
            <div className="text-3xl font-bold gradient-text mb-1">24/7</div>
            <div className="text-xs text-gray-500 uppercase tracking-wider font-bold">Support</div>
          </div>
        </div>
      </section>

      {/* Trust Badges Section */}
      <TrustBadges />

      {/* Featured Fleet Section */}
      <section className="py-24 bg-gray-50 relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-white to-transparent opacity-50 pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <div className="text-center mb-16">
            <span className="text-magic-burgundy font-bold uppercase tracking-[0.2em] text-xs mb-2 block animate-slide-in-left">Our Collection</span>
            <h2 className="text-4xl md:text-5xl font-serif font-bold text-gray-900 mb-6">Featured Vehicles</h2>
            <div className="w-24 h-1.5 gradient-burgundy mx-auto rounded-full"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
            {featuredCars.map((car, index) => (
              <div key={car.id} className="appear-animate" style={{ animationDelay: `${index * 150}ms` }}>
                <CarCard car={car} lang={lang} />
              </div>
            ))}
          </div>

          <div className="text-center">
            <Link
              to="/cars"
              className="inline-flex items-center gap-3 text-gray-900 font-bold hover:text-magic-burgundy transition-all uppercase tracking-widest border-b-2 border-gray-900 hover:border-magic-burgundy pb-2 text-sm group"
            >
              View Full Fleet <ChevronRight size={16} className="group-hover:translate-x-2 transition-transform" />
            </Link>
          </div>
        </div>
      </section>

      {/* Why Choose Us - Enhanced */}
      <section className="py-24 bg-white relative">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-20">
            <h2 className="text-3xl md:text-4xl font-heading font-bold text-black mb-4">
              {t.whyUs.title}
            </h2>
            <p className="text-gray-500 max-w-2xl mx-auto">Experience the difference with our premium car rental service tailored for your comfort.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="p-8 text-center group rounded-2xl hover:bg-gray-50 transition-all duration-300 shimmer-overlay border border-transparent hover:border-gray-100">
              <div className="bg-magic-beige w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:bg-magic-burgundy transition-all duration-500 shadow-sm group-hover:shadow-lg group-hover:scale-110">
                <CheckCircle className="text-black w-8 h-8 group-hover:text-white transition-colors" />
              </div>
              <h3 className="text-xl font-bold text-black mb-3">{t.whyUs.price}</h3>
              <p className="text-gray-500 text-sm leading-relaxed group-hover:text-gray-600">Best rates in Tunis guaranteed with no hidden fees.</p>
            </div>
            <div className="p-8 text-center group rounded-2xl hover:bg-gray-50 transition-all duration-300 shimmer-overlay border border-transparent hover:border-gray-100">
              <div className="bg-magic-beige w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:bg-magic-burgundy transition-all duration-500 shadow-sm group-hover:shadow-lg group-hover:scale-110">
                <Clock className="text-black w-8 h-8 group-hover:text-white transition-colors" />
              </div>
              <h3 className="text-xl font-bold text-black mb-3">{t.whyUs.support}</h3>
              <p className="text-gray-500 text-sm leading-relaxed group-hover:text-gray-600">24/7 dedicated assistance for your peace of mind.</p>
            </div>
            <div className="p-8 text-center group rounded-2xl hover:bg-gray-50 transition-all duration-300 shimmer-overlay border border-transparent hover:border-gray-100">
              <div className="bg-magic-beige w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:bg-magic-burgundy transition-all duration-500 shadow-sm group-hover:shadow-lg group-hover:scale-110">
                <Shield className="text-black w-8 h-8 group-hover:text-white transition-colors" />
              </div>
              <h3 className="text-xl font-bold text-black mb-3">{t.whyUs.insurance}</h3>
              <p className="text-gray-500 text-sm leading-relaxed group-hover:text-gray-600">Comprehensive coverage included in all rentals.</p>
            </div>
            <div className="p-8 text-center group rounded-2xl hover:bg-gray-50 transition-all duration-300 shimmer-overlay border border-transparent hover:border-gray-100">
              <div className="bg-magic-beige w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:bg-magic-burgundy transition-all duration-500 shadow-sm group-hover:shadow-lg group-hover:scale-110">
                <Zap className="text-black w-8 h-8 group-hover:text-white transition-colors" />
              </div>
              <h3 className="text-xl font-bold text-black mb-3">{t.whyUs.delivery}</h3>
              <p className="text-gray-500 text-sm leading-relaxed group-hover:text-gray-600">Free delivery to Tunis Carthage Airport and city center.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Satisfaction Guarantee */}
      <section className="py-24 bg-gray-900 text-white relative overflow-hidden">
        {/* Abstract background shapes */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 opacity-20">
          <div className="absolute -top-[20%] -right-[10%] w-[600px] h-[600px] rounded-full bg-magic-burgundy blur-[120px]"></div>
          <div className="absolute top-[40%] -left-[10%] w-[400px] h-[400px] rounded-full bg-blue-900 blur-[100px]"></div>
        </div>

        <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
          <div className="inline-block p-4 rounded-full bg-white/10 backdrop-blur-md shadow-lg mb-8 transform hover:scale-110 transition-transform animate-pulse-glow">
            <ShieldCheck className="w-12 h-12 text-white" />
          </div>
          <h2 className="text-4xl md:text-5xl font-serif font-bold text-white mb-6 leading-tight">100% Satisfaction Guarantee</h2>
          <p className="text-gray-300 mb-12 text-lg leading-relaxed max-w-2xl mx-auto font-light">
            We are committed to providing you with the best car rental experience in Tunis.
            Clean cars, transparent pricing, and absolute peace of mind.
          </p>

          <div className="flex flex-col md:flex-row justify-center gap-6 md:gap-12 text-sm font-bold text-white uppercase tracking-widest mb-12">
            <span className="flex items-center justify-center gap-3 bg-white/5 px-6 py-3 rounded-full border border-white/10 hover:bg-white/10 transition-colors">
              <CheckCircle size={18} className="text-green-400" /> Free Cancellation
            </span>
            <span className="flex items-center justify-center gap-3 bg-white/5 px-6 py-3 rounded-full border border-white/10 hover:bg-white/10 transition-colors">
              <CheckCircle size={18} className="text-green-400" /> No Hidden Fees
            </span>
            <span className="flex items-center justify-center gap-3 bg-white/5 px-6 py-3 rounded-full border border-white/10 hover:bg-white/10 transition-colors">
              <CheckCircle size={18} className="text-green-400" /> Instant Confirmation
            </span>
          </div>

          <div>
            <Link to="/contact" className="inline-block text-white font-bold hover:text-magic-gold transition-colors border-2 border-white/20 hover:border-magic-gold rounded-full px-8 py-3 uppercase tracking-wider text-sm">
              Contact Support Team
            </Link>
          </div>
        </div>
      </section>

      {/* Social Media & Community */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-heading font-bold text-black mb-12">Join Our Growing Community</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <a href={COMPANY_INFO.socials.instagram} className="flex flex-col items-center p-8 bg-white border border-gray-100 rounded-2xl hover:border-pink-200 hover:shadow-xl hover:shadow-pink-100/50 transition-all group hover:-translate-y-2">
              <div className="bg-gradient-to-br from-purple-500 to-pink-500 p-4 rounded-full shadow-lg mb-6 group-hover:scale-110 transition-transform text-white">
                <Instagram className="w-8 h-8" />
              </div>
              <span className="font-bold text-3xl text-black mb-1">{COMPANY_INFO.socialStats.instagram}</span>
              <span className="text-gray-400 text-xs uppercase tracking-widest font-bold">Followers</span>
            </a>
            <a href={COMPANY_INFO.socials.facebook} className="flex flex-col items-center p-8 bg-white border border-gray-100 rounded-2xl hover:border-blue-200 hover:shadow-xl hover:shadow-blue-100/50 transition-all group hover:-translate-y-2">
              <div className="bg-gradient-to-br from-blue-600 to-blue-400 p-4 rounded-full shadow-lg mb-6 group-hover:scale-110 transition-transform text-white">
                <Facebook className="w-8 h-8" />
              </div>
              <span className="font-bold text-3xl text-black mb-1">{COMPANY_INFO.socialStats.facebook}</span>
              <span className="text-gray-400 text-xs uppercase tracking-widest font-bold">Fans</span>
            </a>
            <a href={COMPANY_INFO.socials.tiktok} className="flex flex-col items-center p-8 bg-white border border-gray-100 rounded-2xl hover:border-gray-300 hover:shadow-xl hover:shadow-gray-200/50 transition-all group hover:-translate-y-2">
              <div className="bg-gradient-to-br from-gray-900 to-black p-4 rounded-full shadow-lg mb-6 group-hover:scale-110 transition-transform text-white">
                <Video className="w-8 h-8" />
              </div>
              <span className="font-bold text-3xl text-black mb-1">{COMPANY_INFO.socialStats.tiktok}</span>
              <span className="text-gray-400 text-xs uppercase tracking-widest font-bold">Views</span>
            </a>
          </div>
        </div>
      </section>

      {/* Testimonials - Premium Dark Mode */}
      <section className="py-24 bg-[#050505] text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10"></div>
        {/* Bloom */}
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[800px] h-[300px] bg-magic-burgundy/20 blur-[150px] rounded-full"></div>

        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <div className="text-center mb-16">
            <span className="text-magic-burgundy font-bold uppercase text-xs tracking-[0.2em] mb-3 block">Testimonials</span>
            <h2 className="text-4xl font-serif font-bold text-white">Client Experiences</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {TESTIMONIALS.map((item, index) => (
              <div key={item.id} className="glass-card p-8 rounded-2xl relative group hover:bg-white/5 transition-all duration-300">
                <div className="absolute -top-4 -right-4 text-8xl font-serif text-white/5 opacity-50 font-bold group-hover:translate-x-2 transition-transform">"</div>

                <div className="flex gap-1 mb-6">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={14} className={i < item.rating ? "text-magic-gold fill-magic-gold" : "text-gray-700"} />
                  ))}
                </div>

                <p className="text-gray-300 italic mb-8 font-light text-lg leading-relaxed relative z-10">"{item.comment}"</p>

                <div className="flex items-center gap-4 mt-auto border-t border-white/5 pt-6">
                  <div className="w-12 h-12 rounded-full gradient-burgundy flex items-center justify-center font-bold text-white text-lg shadow-lg group-hover:scale-110 transition-transform">
                    {item.name.charAt(0)}
                  </div>
                  <div className="flex flex-col">
                    <span className="text-white font-bold tracking-wide">{item.name}</span>
                    <span className="text-gray-500 text-xs flex items-center gap-1.5 uppercase font-medium tracking-wider"><CheckCircle size={10} className="text-green-500" /> Verified Renter</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;