
import React, { useState } from 'react';
import { TRANSLATIONS, FAQS } from '../constants';
import { Language } from '../types';
import SEO from '../components/SEO';
import { ChevronDown, ChevronUp, HelpCircle } from 'lucide-react';

interface FAQProps {
  lang: Language;
}

const FAQ: React.FC<FAQProps> = ({ lang }) => {
  const t = TRANSLATIONS[lang];
  const questions = FAQS[lang];
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggle = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className="min-h-screen bg-magic-black pt-28 pb-20">
      <SEO 
        title={t.seo.faqTitle} 
        description="Foire aux questions concernant la location de voiture à Tunis avec MAGIC RC."
        lang={lang} 
      />
      
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <div className="flex justify-center mb-4">
             <div className="bg-magic-red/10 p-4 rounded-full">
                <HelpCircle className="text-magic-red w-12 h-12" />
             </div>
          </div>
          <h1 className="text-4xl font-heading font-bold text-white mb-4">{t.footer.faq}</h1>
          <div className="w-24 h-1 bg-magic-red mx-auto rounded-full"></div>
        </div>

        <div className="space-y-4">
          {questions.map((item, index) => (
            <div 
              key={index} 
              className={`bg-magic-dark border ${openIndex === index ? 'border-magic-red' : 'border-magic-gray'} rounded-xl transition-all duration-300 overflow-hidden`}
            >
              <button 
                onClick={() => toggle(index)}
                className="w-full px-6 py-5 flex items-center justify-between text-left focus:outline-none"
              >
                <span className={`font-bold text-lg ${openIndex === index ? 'text-magic-red' : 'text-white'}`}>
                  {item.question}
                </span>
                {openIndex === index ? (
                  <ChevronUp className="text-magic-red flex-shrink-0 ml-4" />
                ) : (
                  <ChevronDown className="text-gray-400 flex-shrink-0 ml-4" />
                )}
              </button>
              
              <div 
                className={`px-6 overflow-hidden transition-all duration-300 ${
                  openIndex === index ? 'max-h-48 pb-6 opacity-100' : 'max-h-0 opacity-0'
                }`}
              >
                <p className="text-gray-400 leading-relaxed border-t border-gray-800 pt-4">
                  {item.answer}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default FAQ;
