
import React from 'react';
import { TRANSLATIONS } from '../constants';
import { Language } from '../types';
import SEO from '../components/SEO';
import { Lock } from 'lucide-react';

interface PrivacyProps {
  lang: Language;
}

const Privacy: React.FC<PrivacyProps> = ({ lang }) => {
  const t = TRANSLATIONS[lang];

  return (
    <div className="min-h-screen bg-magic-black pt-28 pb-20">
      <SEO 
        title={t.seo.privacyTitle} 
        description="Politique de Confidentialité de MAGIC RC - Protection de vos données personnelles."
        lang={lang} 
      />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-4 mb-10 border-b border-magic-gray pb-6">
           <Lock className="text-magic-red w-10 h-10" />
           <h1 className="text-3xl font-heading font-bold text-white">{t.footer.privacy}</h1>
        </div>

        <div className="prose prose-invert prose-lg max-w-none text-gray-300">
           {lang === 'fr' ? (
             <>
               <p>Chez MAGIC RC, nous accordons une grande importance à la confidentialité de vos données personnelles. Cette politique décrit comment nous collectons, utilisons et protégeons vos informations.</p>
               
               <h3>1. Collecte des Informations</h3>
               <p>Nous collectons les informations que vous nous fournissez lors de la réservation, telles que votre nom, adresse, numéro de téléphone, adresse e-mail et informations de permis de conduire.</p>
               
               <h3>2. Utilisation des Données</h3>
               <p>Vos données sont utilisées pour traiter vos réservations, communiquer avec vous concernant nos services, et améliorer votre expérience client. Nous ne vendons pas vos données à des tiers.</p>
               
               <h3>3. Sécurité</h3>
               <p>Nous mettons en œuvre des mesures de sécurité techniques et organisationnelles pour protéger vos données contre l'accès non autorisé, la perte ou l'altération.</p>
               
               <h3>4. Cookies</h3>
               <p>Ce site utilise des cookies pour améliorer la navigation et analyser le trafic (Google Analytics). Vous pouvez contrôler les cookies via les paramètres de votre navigateur.</p>
               
               <h3>5. Vos Droits</h3>
               <p>Conformément à la législation en vigueur, vous disposez d'un droit d'accès, de rectification et de suppression de vos données personnelles. Contactez-nous pour exercer ces droits.</p>
             </>
           ) : (
             <div dir="rtl">
               <p>في MAGIC RC، نولي أهمية كبيرة لخصوصية بياناتك الشخصية. تصف هذه السياسة كيفية جمعنا واستخدامنا وحمايتنا لمعلوماتك.</p>
               
               <h3>1. جمع المعلومات</h3>
               <p>نقوم بجمع المعلومات التي تقدمها لنا عند الحجز، مثل الاسم والعنوان ورقم الهاتف والبريد الإلكتروني ومعلومات رخصة القيادة.</p>
               
               <h3>2. استخدام البيانات</h3>
               <p>تُستخدم بياناتك لمعالجة حجوزاتك، والتواصل معك بشأن خدماتنا، وتحسين تجربتك. نحن لا نبيع بياناتك لأطراف ثالثة.</p>
               
               <h3>3. الأمان</h3>
               <p>نحن نطبق تدابير أمنية تقنية وتنظيمية لحماية بياناتك من الوصول غير المصرح به أو الضياع أو التغيير.</p>
               
               <h3>4. ملفات تعريف الارتباط (Cookies)</h3>
               <p>يستخدم هذا الموقع ملفات تعريف الارتباط لتحسين التصفح وتحليل حركة المرور.</p>
             </div>
           )}
        </div>
      </div>
    </div>
  );
};

export default Privacy;
