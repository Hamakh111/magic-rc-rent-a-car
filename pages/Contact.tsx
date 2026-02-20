
import React from 'react';
import { COMPANY_INFO, TRANSLATIONS } from '../constants';
import { Language } from '../types';
import { Phone, Mail, MapPin } from 'lucide-react';
import SEO from '../components/SEO';

interface ContactProps {
  lang: Language;
}

const Contact: React.FC<ContactProps> = ({ lang }) => {
  const t = TRANSLATIONS[lang];

  return (
    <div className="min-h-screen bg-magic-beige pt-28 pb-20">
      <SEO 
        title={t.seo.contactTitle} 
        description={t.seo.contactDesc} 
        keywords={t.seo.contactKeywords}
        lang={lang} 
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h1 className="text-4xl font-heading font-bold text-black mb-4">{t.contact.title}</h1>
          <div className="w-24 h-1 bg-magic-burgundy mx-auto rounded-full"></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          {/* Contact Info */}
          <div className="space-y-8">
            <div className="bg-white p-8 rounded-xl border border-gray-200 shadow-md hover:border-magic-burgundy transition-colors">
              <h3 className="text-xl font-bold text-black mb-6">{t.contact.info}</h3>
              
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="bg-magic-burgundy/5 p-3 rounded-full">
                    <Phone className="text-magic-burgundy" size={24} />
                  </div>
                  <div>
                    <p className="text-gray-400 text-sm mb-1 uppercase tracking-wide">Call Us</p>
                    <p className="text-gray-900 font-bold text-lg">{COMPANY_INFO.phone1}</p>
                    <p className="text-gray-900 font-bold text-lg">{COMPANY_INFO.phone2}</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="bg-magic-burgundy/5 p-3 rounded-full">
                    <Mail className="text-magic-burgundy" size={24} />
                  </div>
                  <div>
                    <p className="text-gray-400 text-sm mb-1 uppercase tracking-wide">Email Us</p>
                    <p className="text-gray-900 font-bold">{COMPANY_INFO.email}</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="bg-magic-burgundy/5 p-3 rounded-full">
                    <MapPin className="text-magic-burgundy" size={24} />
                  </div>
                  <div>
                    <p className="text-gray-400 text-sm mb-1 uppercase tracking-wide">Visit Us</p>
                    <p className="text-gray-900 font-bold max-w-xs leading-relaxed">{COMPANY_INFO.address}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Socials Grid */}
            <div className="grid grid-cols-3 gap-4">
               <a href={COMPANY_INFO.socials.facebook} className="bg-[#1877F2] p-4 rounded-lg text-white flex justify-center items-center font-bold hover:opacity-90 shadow-md">FB</a>
               <a href={COMPANY_INFO.socials.instagram} className="bg-gradient-to-tr from-yellow-500 to-purple-600 p-4 rounded-lg text-white flex justify-center items-center font-bold hover:opacity-90 shadow-md">IG</a>
               <a href={COMPANY_INFO.socials.tiktok} className="bg-black p-4 rounded-lg text-white flex justify-center items-center font-bold hover:bg-gray-800 shadow-md">TT</a>
            </div>
          </div>

          {/* Map & Form */}
          <div className="space-y-8">
            {/* Google Maps Embed */}
            <div className="h-96 bg-gray-200 rounded-xl overflow-hidden border border-gray-300 shadow-md">
              <iframe 
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3194.279815802148!2d10.181532315290614!3d36.81220297994645!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x12fd338787f00001%3A0x0!2zMzbCsDQ4JzQ0LjAiTiAxMMKwMTEnMDAuNiJF!5e0!3m2!1sen!2stn!4v1620000000000!5m2!1sen!2stn" 
                width="100%" 
                height="100%" 
                style={{ border: 0 }} 
                allowFullScreen={true} 
                loading="lazy"
                title="Google Maps"
              ></iframe>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
