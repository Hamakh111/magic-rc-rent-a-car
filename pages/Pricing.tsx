import React from 'react';
import { PRICING_TIERS, TRANSLATIONS, CARS } from '../constants';
import { Language } from '../types';
import { Link } from 'react-router-dom';
import SEO from '../components/SEO';

interface PricingProps {
  lang: Language;
}

const Pricing: React.FC<PricingProps> = ({ lang }) => {
  const t = TRANSLATIONS[lang];

  return (
    <div className="min-h-screen bg-magic-beige pt-28 pb-20">
      <SEO
        title={t.seo.pricingTitle}
        description={t.seo.pricingDesc}
        keywords={t.seo.pricingKeywords}
        lang={lang}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h1 className="text-4xl font-heading font-bold text-black mb-4">{t.pricing.title}</h1>
          <p className="text-gray-500 max-w-2xl mx-auto">{t.pricing.note}</p>
        </div>

        {/* Pricing Tiers - Cards on Mobile */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {PRICING_TIERS.map((tier, idx) => (
            <div key={idx} className="bg-white border border-gray-200 p-6 rounded-xl text-center hover:border-magic-burgundy hover:shadow-lg transition-all group">
              <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-magic-burgundy transition-colors">{tier.duration}</h3>
              <p className="text-magic-burgundy font-bold text-lg">{tier.discount}</p>
            </div>
          ))}
        </div>

        {/* Detailed Table - Mobile Card View Optimized */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-md overflow-hidden">
          <table className="w-full text-left text-gray-700 mobile-card-table">
            <thead className="bg-gray-50 text-gray-900 uppercase text-xs font-bold tracking-wider hidden md:table-header-group">
              <tr>
                <th className="px-6 py-4">{t.cars.title}</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">1-2 Days</th>
                <th className="px-6 py-4">3-7 Days</th>
                <th className="px-6 py-4"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 block md:table-row-group p-4 md:p-0">
              {CARS.map((car) => (
                <tr key={car.id} className="hover:bg-gray-50 transition-colors block md:table-row mb-4 md:mb-0 border md:border-0 rounded-lg md:rounded-none p-4 md:p-0 shadow-sm md:shadow-none">
                  <td className="px-6 py-2 md:py-4 font-bold text-black flex justify-between md:table-cell" data-label={t.cars.title}>
                    <span className="md:hidden text-gray-500 text-xs uppercase font-semibold">Car</span>
                    {car.name}
                  </td>
                  <td className="px-6 py-2 md:py-4 flex justify-between md:table-cell" data-label="Category">
                    <span className="md:hidden text-gray-500 text-xs uppercase font-semibold">Category</span>
                    <span className="text-xs font-bold uppercase px-2 py-1 rounded bg-gray-100 text-gray-600">
                      {car.category}
                    </span>
                  </td>
                  <td className="px-6 py-2 md:py-4 flex justify-between md:table-cell" data-label="1-2 Days">
                    <span className="md:hidden text-gray-500 text-xs uppercase font-semibold">1-2 Days</span>
                    {car.price} TND
                  </td>
                  <td className="px-6 py-2 md:py-4 text-magic-burgundy font-bold flex justify-between md:table-cell" data-label="3-7 Days">
                    <span className="md:hidden text-gray-500 text-xs uppercase font-semibold">3-7 Days</span>
                    {Math.round(car.price * 0.9)} TND
                  </td>
                  <td className="px-6 py-4 text-right flex justify-end md:table-cell mt-2 md:mt-0 border-t md:border-t-0 pt-4 md:pt-4">
                    <Link
                      to={`/reservation?car=${car.id}`}
                      className="w-full md:w-auto inline-block text-center bg-black md:bg-transparent text-white md:text-black md:hover:text-magic-burgundy text-sm font-bold py-3 md:py-0 rounded md:rounded-none hover:bg-magic-burgundy transition-colors underline-offset-4 md:underline"
                    >
                      {t.reservation.form.car}
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-12 text-center">
          <Link to="/contact" className="inline-block bg-black text-white font-bold py-4 px-10 rounded-sm hover:bg-gray-800 transition-colors uppercase tracking-widest shadow-lg w-full md:w-auto">
            {t.pricing.contactForQuote}
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Pricing;
