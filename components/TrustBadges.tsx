import React from 'react';
import { ShieldCheck, Clock, ThumbsUp, CreditCard } from 'lucide-react';

const TrustBadges: React.FC = () => {
  const badges = [
    { icon: <ShieldCheck size={32} />, title: "Fully Insured", desc: "Comprehensive coverage" },
    { icon: <Clock size={32} />, title: "24/7 Support", desc: "Always here for you" },
    { icon: <ThumbsUp size={32} />, title: "Best Price", desc: "Guaranteed rates" },
    { icon: <CreditCard size={32} />, title: "Secure Payment", desc: "100% secure transaction" },
  ];

  return (
    <section className="bg-white border-y border-gray-100 py-12 relative overflow-hidden">
      {/* Decorative blobs */}
      <div className="section-blob w-64 h-64 bg-magic-burgundy -top-20 -left-20"></div>
      <div className="section-blob w-48 h-48 bg-magic-gold -bottom-10 -right-10"></div>

      <div className="max-w-7xl mx-auto px-4 relative z-10">
        <div className="text-center mb-10">
          <h2 className="text-2xl font-bold text-gray-900">Our Guarantee</h2>
          <div className="w-16 h-1 gradient-burgundy mx-auto rounded-full mt-2"></div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {badges.map((badge, index) => (
            <div key={index} className="flex flex-col items-center gap-3 p-6 rounded-2xl hover:bg-gray-50 transition-all group hover-lift cursor-default">
              <div className="bg-magic-beige w-20 h-20 rounded-2xl flex items-center justify-center mx-auto group-hover:bg-magic-burgundy transition-all duration-500 shadow-sm group-hover:shadow-lg group-hover:rounded-xl">
                <div className="text-gray-400 group-hover:text-white transition-colors transform group-hover:scale-110 duration-300">
                  {badge.icon}
                </div>
              </div>
              <div>
                <h4 className="font-bold text-gray-900 text-lg">{badge.title}</h4>
                <p className="text-xs text-gray-500 mt-1">{badge.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TrustBadges;