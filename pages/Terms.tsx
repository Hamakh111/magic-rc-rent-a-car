
import React from 'react';
import { TRANSLATIONS } from '../constants';
import { Language } from '../types';
import SEO from '../components/SEO';
import { FileText } from 'lucide-react';

interface TermsProps {
  lang: Language;
}

const Terms: React.FC<TermsProps> = ({ lang }) => {
  const t = TRANSLATIONS[lang];

  return (
    <div className="min-h-screen bg-magic-black pt-28 pb-20">
      <SEO 
        title={t.seo.termsTitle} 
        description="Conditions Générales d'Utilisation de MAGIC RC Rent A Car."
        lang={lang} 
      />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-4 mb-10 border-b border-magic-gray pb-6">
           <FileText className="text-magic-red w-10 h-10" />
           <h1 className="text-3xl font-heading font-bold text-white">{t.footer.terms}</h1>
        </div>

        <div className="prose prose-invert prose-lg max-w-none text-gray-300">
           {/* Content simulated based on language */}
           {lang === 'fr' ? (
             <>
               <p>Dernière mise à jour : {new Date().toLocaleDateString('fr-FR')}</p>
               
               <h3>1. Acceptation des Conditions</h3>
               <p>En accédant à ce site web et en utilisant nos services de location de voitures, vous acceptez d'être lié par les présentes conditions générales d'utilisation. Si vous n'acceptez pas ces conditions, veuillez ne pas utiliser nos services.</p>
               
               <h3>2. Réservations</h3>
               <p>Toutes les réservations effectuées via notre site web sont sujettes à confirmation. Nous nous réservons le droit de refuser toute réservation à notre seule discrétion. Une confirmation vous sera envoyée par e-mail ou téléphone.</p>
               
               <h3>3. Tarifs et Paiement</h3>
               <p>Les prix affichés sur le site sont en Dinar Tunisien (TND) et incluent la TVA applicable. Les tarifs peuvent changer sans préavis. Le paiement intégral ou un acompte peut être exigé lors de la réservation.</p>
               
               <h3>4. Annulation</h3>
               <p>Vous pouvez annuler votre réservation sans frais jusqu'à 48 heures avant la date de prise en charge prévue. Passé ce délai, des frais d'annulation peuvent s'appliquer.</p>
               
               <h3>5. Utilisation du Véhicule</h3>
               <p>Le locataire s'engage à utiliser le véhicule en bon père de famille, à respecter le code de la route tunisien et à ne pas utiliser le véhicule à des fins illégales ou pour le transport de marchandises dangereuses.</p>
               
               <h3>6. Responsabilité</h3>
               <p>MAGIC RC ne saurait être tenu responsable des objets oubliés dans les véhicules ou des dommages indirects liés à l'utilisation de nos services.</p>
             </>
           ) : (
             <div dir="rtl">
               <p>آخر تحديث: {new Date().toLocaleDateString('ar-TN')}</p>
               
               <h3>1. قبول الشروط</h3>
               <p>من خلال الدخول إلى هذا الموقع واستخدام خدمات تأجير السيارات لدينا، فإنك توافق على الالتزام بشروط وأحكام الاستخدام هذه.</p>
               
               <h3>2. الحجوزات</h3>
               <p>تخضع جميع الحجوزات التي تتم عبر موقعنا للتأكيد. نحتفظ بالحق في رفض أي حجز وفقًا لتقديرنا الخاص.</p>
               
               <h3>3. الأسعار والدفع</h3>
               <p>الأسعار المعروضة على الموقع بالدينار التونسي (TND) وتشمل ضريبة القيمة المضافة. قد تتغير الأسعار دون إشعار مسبق.</p>
               
               <h3>4. الإلغاء</h3>
               <p>يمكنك إلغاء حجزك مجانًا حتى 48 ساعة قبل موعد الاستلام المقرر.</p>
               
               <h3>5. استخدام السيارة</h3>
               <p>يتعهد المستأجر باستخدام السيارة بشكل مسؤول، واحترام قانون المرور التونسي، وعدم استخدام السيارة لأغراض غير قانونية.</p>
             </div>
           )}
        </div>
      </div>
    </div>
  );
};

export default Terms;
