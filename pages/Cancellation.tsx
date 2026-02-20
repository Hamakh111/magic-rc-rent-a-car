
import React from 'react';
import { TRANSLATIONS } from '../constants';
import { Language } from '../types';
import SEO from '../components/SEO';
import { Ban, Clock, AlertTriangle, CheckCircle, RefreshCw } from 'lucide-react';

interface CancellationProps {
  lang: Language;
}

const Cancellation: React.FC<CancellationProps> = ({ lang }) => {
  const t = TRANSLATIONS[lang];

  return (
    <div className="min-h-screen bg-magic-black pt-28 pb-20">
      <SEO 
        title={t.seo.cancellationTitle} 
        description={t.seo.cancellationDesc} 
        keywords="annulation location voiture, remboursement magic rc, conditions annulation"
        lang={lang} 
      />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
           <div className="flex justify-center mb-4">
              <div className="bg-magic-red/10 p-4 rounded-full">
                 <Ban className="text-magic-red w-12 h-12" />
              </div>
           </div>
           <h1 className="text-4xl font-heading font-bold text-white mb-4">
             {lang === 'fr' ? "Politique d'Annulation" : "سياسة الإلغاء"}
           </h1>
           <div className="w-24 h-1 bg-magic-red mx-auto rounded-full"></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          <div className="bg-magic-dark p-8 rounded-2xl border border-magic-gray">
             <div className="flex items-center gap-4 mb-4">
                <div className="bg-green-500/10 p-3 rounded-full">
                   <CheckCircle className="text-green-500" size={24} />
                </div>
                <h3 className="text-xl font-bold text-white">
                  {lang === 'fr' ? "Annulation Gratuite" : "إلغاء مجاني"}
                </h3>
             </div>
             <p className="text-gray-400 leading-relaxed">
               {lang === 'fr' 
                 ? "L'annulation est gratuite jusqu'à 48 heures avant la date et l'heure prévues de prise en charge du véhicule. Vous serez intégralement remboursé."
                 : "الإلغاء مجاني حتى 48 ساعة قبل التاريخ والوقت المحددين لاستلام السيارة. سيتم استرداد المبلغ بالكامل."}
             </p>
          </div>

          <div className="bg-magic-dark p-8 rounded-2xl border border-magic-gray">
             <div className="flex items-center gap-4 mb-4">
                <div className="bg-orange-500/10 p-3 rounded-full">
                   <Clock className="text-orange-500" size={24} />
                </div>
                <h3 className="text-xl font-bold text-white">
                  {lang === 'fr' ? "Annulation Tardive" : "إلغاء متأخر"}
                </h3>
             </div>
             <p className="text-gray-400 leading-relaxed">
               {lang === 'fr' 
                 ? "Si l'annulation intervient moins de 48 heures avant la prise en charge, 50% du montant de la première journée de location sera retenu."
                 : "إذا تم الإلغاء قبل أقل من 48 ساعة من الاستلام، سيتم خصم 50% من مبلغ اليوم الأول للإيجار."}
             </p>
          </div>

          <div className="bg-magic-dark p-8 rounded-2xl border border-magic-gray">
             <div className="flex items-center gap-4 mb-4">
                <div className="bg-red-500/10 p-3 rounded-full">
                   <AlertTriangle className="text-red-500" size={24} />
                </div>
                <h3 className="text-xl font-bold text-white">
                  {lang === 'fr' ? "Non-Présentation (No-Show)" : "عدم الحضور"}
                </h3>
             </div>
             <p className="text-gray-400 leading-relaxed">
               {lang === 'fr' 
                 ? "En cas de non-présentation sans annulation préalable, le montant total de la réservation ou un minimum de 2 jours de location sera facturé."
                 : "في حال عدم الحضور دون إلغاء مسبق، سيتم احتساب كامل مبلغ الحجز أو ما يعادل يومين إيجار كحد أدنى."}
             </p>
          </div>

          <div className="bg-magic-dark p-8 rounded-2xl border border-magic-gray">
             <div className="flex items-center gap-4 mb-4">
                <div className="bg-blue-500/10 p-3 rounded-full">
                   <RefreshCw className="text-blue-500" size={24} />
                </div>
                <h3 className="text-xl font-bold text-white">
                  {lang === 'fr' ? "Remboursement" : "استرداد الأموال"}
                </h3>
             </div>
             <p className="text-gray-400 leading-relaxed">
               {lang === 'fr' 
                 ? "Les remboursements sont traités dans un délai de 7 à 14 jours ouvrables via le mode de paiement initial."
                 : "تتم معالجة عمليات الاسترداد في غضون 7 إلى 14 يوم عمل عبر وسيلة الدفع الأصلية."}
             </p>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Cancellation;
