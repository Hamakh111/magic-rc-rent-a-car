
import React from 'react';
import { TRANSLATIONS } from '../constants';
import { Language } from '../types';
import SEO from '../components/SEO';
import { Car, UserCheck, CreditCard, Fuel } from 'lucide-react';

interface ConditionsProps {
  lang: Language;
}

const RentalConditions: React.FC<ConditionsProps> = ({ lang }) => {
  const t = TRANSLATIONS[lang];

  return (
    <div className="min-h-screen bg-magic-black pt-28 pb-20">
      <SEO 
        title={t.seo.rentalConditionsTitle} 
        description="Conditions de location de voiture chez MAGIC RC : Âge, Permis, Caution, Carburant."
        lang={lang} 
      />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
           <h1 className="text-4xl font-heading font-bold text-white mb-4">{t.footer.rentalConditions}</h1>
           <div className="w-24 h-1 bg-magic-red mx-auto rounded-full"></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          <div className="bg-magic-dark p-8 rounded-2xl border border-magic-gray">
             <div className="flex items-center gap-4 mb-4">
                <div className="bg-magic-red/10 p-3 rounded-full">
                   <UserCheck className="text-magic-red" size={24} />
                </div>
                <h3 className="text-xl font-bold text-white">
                  {lang === 'fr' ? "Conducteur" : "السائق"}
                </h3>
             </div>
             <p className="text-gray-400">
               {lang === 'fr' 
                 ? "L'âge minimum requis est de 25 ans. Le conducteur doit être titulaire d'un permis de conduire valide depuis au moins 2 ans."
                 : "الحد الأدنى للعمر المطلوب هو 25 سنة. يجب أن يكون السائق حاصلاً على رخصة قيادة سارية المفعول لمدة عامين على الأقل."}
             </p>
          </div>

          <div className="bg-magic-dark p-8 rounded-2xl border border-magic-gray">
             <div className="flex items-center gap-4 mb-4">
                <div className="bg-magic-red/10 p-3 rounded-full">
                   <CreditCard className="text-magic-red" size={24} />
                </div>
                <h3 className="text-xl font-bold text-white">
                  {lang === 'fr' ? "Paiement & Caution" : "الدفع والضمان"}
                </h3>
             </div>
             <p className="text-gray-400">
               {lang === 'fr' 
                 ? "Le paiement de la location se fait à la livraison. Une caution (franchise) est obligatoire, payable par carte bancaire (pré-autorisation) ou espèces. Elle est restituée au retour du véhicule."
                 : "يتم دفع الإيجار عند التسليم. مبلغ التأمين إلزامي، ويُدفع عن طريق البطاقة البنكية أو نقدًا، ويُسترد عند إرجاع السيارة."}
             </p>
          </div>

          <div className="bg-magic-dark p-8 rounded-2xl border border-magic-gray">
             <div className="flex items-center gap-4 mb-4">
                <div className="bg-magic-red/10 p-3 rounded-full">
                   <Fuel className="text-magic-red" size={24} />
                </div>
                <h3 className="text-xl font-bold text-white">
                  {lang === 'fr' ? "Carburant" : "الوقود"}
                </h3>
             </div>
             <p className="text-gray-400">
               {lang === 'fr' 
                 ? "Le véhicule doit être restitué avec le même niveau de carburant qu'au départ. Tout manquant sera facturé."
                 : "يجب إرجاع السيارة بنفس مستوى الوقود عند الاستلام. سيتم فرض رسوم على أي نقص."}
             </p>
          </div>

          <div className="bg-magic-dark p-8 rounded-2xl border border-magic-gray">
             <div className="flex items-center gap-4 mb-4">
                <div className="bg-magic-red/10 p-3 rounded-full">
                   <Car className="text-magic-red" size={24} />
                </div>
                <h3 className="text-xl font-bold text-white">
                  {lang === 'fr' ? "Utilisation & Territoire" : "الاستخدام"}
                </h3>
             </div>
             <p className="text-gray-400">
               {lang === 'fr' 
                 ? "L'utilisation des véhicules sur les pistes non goudronnées est interdite (sauf 4x4). Il est interdit de sortir le véhicule du territoire tunisien."
                 : "يُمنع استخدام السيارات على الطرق غير المعبدة (باستثناء الدفع الرباعي). يُمنع إخراج السيارة خارج الأراضي التونسية."}
             </p>
          </div>

        </div>
      </div>
    </div>
  );
};

export default RentalConditions;
