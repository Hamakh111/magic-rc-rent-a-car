
import React from 'react';
import { TRANSLATIONS } from '../constants';
import { Language } from '../types';
import { Target, Eye, Award } from 'lucide-react';
import SEO from '../components/SEO';
import OptimizedImage from '../components/OptimizedImage';

interface AboutProps {
  lang: Language;
}

const About: React.FC<AboutProps> = ({ lang }) => {
  const t = TRANSLATIONS[lang];

  return (
    <div className="min-h-screen bg-white pt-28 pb-20">
      <SEO 
        title={t.seo.aboutTitle} 
        description={t.seo.aboutDesc} 
        keywords={t.seo.aboutKeywords}
        lang={lang} 
      />
      {/* Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-20">
        <div className="text-center">
          <h1 className="text-4xl font-heading font-bold text-black mb-6">{t.about.title}</h1>
          <p className="text-gray-600 max-w-2xl mx-auto leading-relaxed text-lg font-serif italic">
            MAGIC RC RENT A CAR is a premier car rental agency based in Tunis. We specialize in providing a seamless, luxury, and reliable travel experience for tourists, professionals, and residents alike.
          </p>
        </div>
      </div>

      {/* Values Grid */}
      <div className="bg-gray-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div className="text-center px-4">
              <div className="w-20 h-20 bg-white border border-gray-200 rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm">
                <Target className="text-magic-burgundy w-10 h-10" />
              </div>
              <h3 className="text-2xl font-bold text-black mb-4">{t.about.missionTitle}</h3>
              <p className="text-gray-500 leading-relaxed">{t.about.missionText}</p>
            </div>
            <div className="text-center px-4">
               <div className="w-20 h-20 bg-white border border-gray-200 rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm">
                <Eye className="text-magic-burgundy w-10 h-10" />
              </div>
              <h3 className="text-2xl font-bold text-black mb-4">{t.about.visionTitle}</h3>
              <p className="text-gray-500 leading-relaxed">{t.about.visionText}</p>
            </div>
            <div className="text-center px-4">
               <div className="w-20 h-20 bg-white border border-gray-200 rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm">
                <Award className="text-magic-burgundy w-10 h-10" />
              </div>
              <h3 className="text-2xl font-bold text-black mb-4">Quality</h3>
              <p className="text-gray-500 leading-relaxed">
                {lang === 'fr' 
                 ? "Engagement envers l'excellence et la satisfaction totale du client." 
                 : "الالتزام بالتميز ورضا العملاء التام."}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Image Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-20">
         <div className="relative rounded-xl overflow-hidden h-96 shadow-2xl">
            <OptimizedImage 
               src="https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?auto=format&fit=crop&q=80&w=1600" 
               alt="Driving in Tunisia - Rent a Car Magic RC" 
               className="w-full h-full object-cover"
               priority={false}
            />
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
               <h2 className="text-3xl md:text-5xl font-bold text-white text-center font-serif">
                  Discover Tunisia with Magic RC
               </h2>
            </div>
         </div>
      </div>
    </div>
  );
};

export default About;
