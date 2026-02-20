
import { Car, PricingTier, Testimonial, FAQItem } from './types';
import { Phone, Mail, MapPin, Facebook, Instagram, Video } from 'lucide-react';

export const COMPANY_INFO = {
  name: "MAGIC RC RENT A CAR",
  phone1: "+216 25 555 394",
  phone2: "+216 24 055 800",
  email: "dikhiljihed@gmail.com",
  address: "Espace Tunis H bureau H3-1, Mon Plaisir, Bab Bhar, Tunis, Tunisia",
  websiteUrl: "https://magicrc.tn",
  whatsappLink: "https://wa.me/21625555394",
  socials: {
    facebook: "https://facebook.com",
    instagram: "https://www.instagram.com/magicrc.rent?igsh=eWpxZzE1b3E2OTYy",
    tiktok: "https://www.tiktok.com/@pepe03ma?_r=1&_t=ZS-93v94YUXpTT"
  },
  socialStats: {
    instagram: "1.2k+",   // Real follower count
    facebook: "850+",     // Real fan count
    tiktok: "15k+"        // Real view count
  }
};

export const CARS: Car[] = [
  {
    id: 1,
    name: "Volkswagen T-Cross",
    brand: "Volkswagen",
    model: "T-Cross",
    category: "SUV",
    price: 200,
    transmission: "Automatic",
    fuel: "Petrol",
    seats: 5,
    doors: 4,
    luggage_capacity: 3,
    year: 2024,
    image: "/t-cross.png",
    ac: true,
    available: true,
    quantity: 2
  },
  {
    id: 2,
    name: "Volkswagen Virtus",
    brand: "Volkswagen",
    model: "Virtus",
    category: "Sedan",
    price: 170,
    transmission: "Automatic",
    fuel: "Petrol",
    seats: 5,
    doors: 4,
    luggage_capacity: 3,
    year: 2024,
    image: "/virtus.png",
    ac: true,
    available: true,
    quantity: 3
  },
  {
    id: 3,
    name: "Renault Clio 5",
    brand: "Renault",
    model: "Clio 5",
    category: "Economy",
    price: 150,
    transmission: "Manual",
    fuel: "Petrol",
    seats: 5,
    doors: 4,
    luggage_capacity: 2,
    year: 2023,
    image: "/clio5.png",
    ac: true,
    available: true,
    quantity: 5
  },
  {
    id: 4,
    name: "Kia Picanto",
    brand: "Kia",
    model: "Picanto",
    category: "Economy",
    price: 150,
    transmission: "Manual",
    fuel: "Petrol",
    seats: 4,
    doors: 4,
    luggage_capacity: 1,
    year: 2024,
    image: "/picanto.png",
    ac: true,
    available: true,
    quantity: 3,
    colors: [
      { name: "Blanc", hex: "#ffffff", image: "/picanto.png" },
      { name: "Vert Sauge", hex: "#95a595", image: "/picanto2.png" }
    ]
  },
  {
    id: 5,
    name: "Kia Picanto",
    brand: "Kia",
    model: "Picanto",
    category: "Economy",
    price: 180,
    transmission: "Automatic",
    fuel: "Petrol",
    seats: 4,
    doors: 4,
    luggage_capacity: 1,
    year: 2024,
    image: "/picanto.png",
    ac: true,
    available: true,
    quantity: 2,
    colors: [
      { name: "Blanc", hex: "#ffffff", image: "/picanto.png" },
      { name: "Vert Sauge", hex: "#95a595", image: "/picanto2.png" }
    ]
  },
  {
    id: 6,
    name: "Suzuki Swift",
    brand: "Suzuki",
    model: "Swift",
    category: "Economy",
    price: 150,
    transmission: "Manual",
    fuel: "Petrol",
    seats: 5,
    doors: 4,
    luggage_capacity: 2,
    year: 2024,
    image: "/swift.png",
    ac: true,
    available: true,
    quantity: 5,
    colors: [
      { name: "Standard", hex: "#D1D5DB", image: "/swift.png" },
      { name: "Edition 2", hex: "#4B5563", image: "/suzuki2.png" },
      { name: "Bleu", hex: "#3b82f6", image: "/bleu.png" }
    ]
  },
  {
    id: 7,
    name: "Hyundai i20",
    brand: "Hyundai",
    model: "i20",
    category: "Economy",
    price: 160,
    transmission: "Manual",
    fuel: "Petrol",
    seats: 5,
    doors: 4,
    luggage_capacity: 2,
    year: 2025,
    image: "/hyn.png",
    ac: true,
    isComingSoon: true,
    availableDate: "28 April 2026",
    quantity: 5,
    colors: [
      { name: "Blanc", hex: "#FFFFFF", image: "/hyn.png" },
      { name: "Gris", hex: "#808080", image: "/hyn.png" },
      { name: "Vert", hex: "#2E8B57", image: "/hyn.png" }
    ]
  },
  {
    id: 8,
    name: "Hyundai i20",
    brand: "Hyundai",
    model: "i20",
    category: "Economy",
    price: 180,
    transmission: "Automatic",
    fuel: "Petrol",
    seats: 5,
    doors: 4,
    luggage_capacity: 2,
    year: 2025,
    image: "/hyn.png",
    ac: true,
    isComingSoon: true,
    availableDate: "28 April 2026",
    quantity: 5,
    colors: [
      { name: "Blanc", hex: "#FFFFFF", image: "/hyn.png" },
      { name: "Gris", hex: "#808080", image: "/hyn.png" },
      { name: "Vert", hex: "#2E8B57", image: "/hyn.png" }
    ]
  }
];

export const PRICING_TIERS: PricingTier[] = [
  { duration: "1 Day", discount: "Base Rate" },
  { duration: "3 Days", discount: "5% Off" },
  { duration: "1 Week", discount: "15% Off" },
  { duration: "1 Month", discount: "Special Rate (Contact Us)" },
];

export const TESTIMONIALS: Testimonial[] = [
  { id: 1, name: "Ahmed Ben Ali", comment: "Service excellent et voiture impeccable. Je recommande vivement !", rating: 5 },
  { id: 2, name: "Sophie Martin", comment: "Great experience for my trip to Tunis. The staff is very professional.", rating: 5 },
  { id: 3, name: "Karim Dridi", comment: "Prix compétitifs et livraison rapide à l'aéroport.", rating: 4 },
];

export const FAQS: Record<string, FAQItem[]> = {
  fr: [
    { question: "Quels documents sont nécessaires ?", answer: "Vous devez présenter un permis de conduire valide (tenu depuis au moins 2 ans) et une pièce d'identité (Passeport ou CIN)." },
    { question: "Faut-il verser une caution ?", answer: "Oui, une caution est requise par pré-autorisation bancaire ou espèces. Le montant dépend de la catégorie du véhicule." },
    { question: "Le kilométrage est-il illimité ?", answer: "Pour les locations de plus de 3 jours, le kilométrage est généralement illimité. Pour les courtes durées, une limite journalière s'applique." },
    { question: "Puis-je annuler ma réservation ?", answer: "L'annulation est gratuite jusqu'à 48 heures avant la prise en charge du véhicule." },
    { question: "Livrez-vous à l'aéroport ?", answer: "Oui, nous livrons gratuitement à l'aéroport de Tunis-Carthage et dans les zones environnantes." }
  ],
  ar: [
    { question: "ما هي الوثائق المطلوبة؟", answer: "يجب تقديم رخصة قيادة سارية المفعول (لمدة عامين على الأقل) وبطاقة هوية أو جواز سفر." },
    { question: "هل يجب دفع مبلغ تأمين؟", answer: "نعم، مطلوب وديعة تأمين عبر البطاقة البنكية أو نقدًا. يعتمد المبلغ على فئة السيارة." },
    { question: "هل المسافة المقطوعة غير محدودة؟", answer: "بالنسبة للإيجارات التي تزيد عن 3 أيام، عادة ما تكون المسافة غير محدودة. للفترات القصيرة، قد يتم تطبيق حد يومي." },
    { question: "هل يمكنني إلغاء حجزي؟", answer: "الإلغاء مجاني حتى 48 ساعة قبل موعد استلام السيارة." },
    { question: "هل تقومون بالتوصيل للمطار؟", answer: "نعم، نقوم بالتوصيل مجانًا إلى مطار تونس قرطاج والمناطق المحيطة." }
  ]
};

export const TRANSLATIONS = {
  fr: {
    seo: {
      defaultTitle: "Location Voiture Tunis - MAGIC RC | Rent a Car Tunisia",
      defaultDesc: "Agence de location de voiture à Tunis (Mon Plaisir). Voitures de luxe et économiques pas cher. Réservez votre véhicule avec Magic RC Rent a Car.",
      homeTitle: "Location Voiture Tunis | Rent a Car Tunisia | MAGIC RC",
      homeDesc: "Leader de la location de voiture à Tunis. Prix pas cher pour Clio, Mercedes, Range Rover. Assurance tous risques et livraison aéroport Tunis Carthage.",
      homeKeywords: "Location voiture Tunis, Rent a car Tunis, Car rental Tunisia, Location voiture pas cher Tunis, Agence location voiture Tunis",

      carsTitle: "Notre Flotte - Location Voiture Pas Cher Tunis | Économique & Luxe",
      carsDesc: "Découvrez nos voitures à louer à Tunis. Renault Clio, Kia Picanto, Golf 8, Mercedes. Tarifs compétitifs pour votre Rent a Car Tunisia.",
      carsKeywords: "Location Clio Tunis, Location Mercedes Tunis, Flotte voitures Tunisie, Location SUV Tunis, Location voiture pas cher",

      pricingTitle: "Tarifs Location Voiture Tunis - Transparents & Pas Cher",
      pricingDesc: "Consultez nos prix pour la location de voiture à Tunis. Offres spéciales pour les locations longue durée. Devis gratuit.",
      pricingKeywords: "Prix location voiture Tunis, Tarif Rent a Car Tunisia, Location voiture pas cher prix",

      reservationTitle: "Réservez Votre Voiture en Ligne - Tunis | MAGIC RC",
      reservationDesc: "Réservation simple et sécurisée de voiture à Tunis. Confirmation immédiate. Paiement sécurisé SSL.",
      reservationKeywords: "Réserver location voiture Tunis, Booking car rental Tunisia, Reservation auto en ligne",

      aboutTitle: "À Propos - Meilleure Agence Location Voiture Tunis | MAGIC RC",
      aboutDesc: "Magic RC Rent a Car : Votre partenaire de confiance à Tunis. Service premium, assistance 24/7 et satisfaction client garantie.",
      aboutKeywords: "Agence location voiture Tunis, Magic RC avis, Meilleur rent a car Tunis",

      contactTitle: "Contactez MAGIC RC - Location Auto Mon Plaisir Tunis",
      contactDesc: "Contactez-nous pour louer une voiture à Tunis. Téléphone, WhatsApp et adresse à Mon Plaisir. Réponse rapide.",
      contactKeywords: "Contact location voiture Tunis, Adresse Magic RC, Téléphone rent a car Tunis",

      faqTitle: "Foire Aux Questions - Location Voiture Tunis | MAGIC RC",
      faqDesc: "Réponses à vos questions sur la location de voiture en Tunisie : caution, kilométrage, assurance, aéroport.",

      termsTitle: "Conditions Générales - Location Voiture Tunis",
      termsDesc: "Conditions de location de voiture chez Magic RC. Lisez nos termes pour une location en toute transparence.",

      privacyTitle: "Politique de Confidentialité - MAGIC RC Rent a Car",
      privacyDesc: "Protection de vos données personnelles lors de votre location de voiture à Tunis.",

      rentalConditionsTitle: "Conditions de Location - Âge et Permis | MAGIC RC",
      rentalConditionsDesc: "Tout savoir sur les conditions pour louer une voiture en Tunisie : âge minimum, permis requis et documents.",

      cancellationTitle: "Politique d'Annulation & Remboursement - MAGIC RC",
      cancellationDesc: "Conditions d'annulation flexibles pour votre location de voiture à Tunis."
    },
    nav: {
      home: "Accueil",
      cars: "Nos Voitures",
      pricing: "Tarifs",
      reservation: "Réservation",
      about: "À Propos",
      contact: "Contact"
    },
    hero: {
      title: "Location de Voitures Premium à Tunis",
      subtitle: "Fiable – Abordable – Professionnel",
      ctaMain: "Réserver Maintenant",
      ctaSec: "Voir les Voitures"
    },
    whyUs: {
      title: "Pourquoi Nous Choisir ?",
      price: "Prix Compétitifs",
      support: "Assistance 24/7",
      insurance: "Assurance Tous Risques",
      delivery: "Livraison Rapide"
    },
    cars: {
      title: "Notre Flotte",
      filterAll: "Tout",
      perDay: "/ jour",
      book: "Réserver",
      details: "Détails"
    },
    pricing: {
      title: "Nos Tarifs",
      note: "Les prix peuvent varier selon la saison et la disponibilité.",
      contactForQuote: "Demander un devis"
    },
    reservation: {
      title: "Réservez Votre Voiture",
      form: {
        firstName: "Prénom",
        lastName: "Nom",
        phone: "Téléphone",
        email: "Email",
        pickupDate: "Date de départ",
        returnDate: "Date de retour",
        car: "Choisir une voiture",
        message: "Message (Optionnel)",
        submit: "Envoyer la demande",
        success: "Votre demande a été envoyée avec succès. Notre équipe vous contactera bientôt."
      }
    },
    about: {
      title: "À Propos de Magic RC",
      missionTitle: "Notre Mission",
      missionText: "Fournir des véhicules de haute qualité pour assurer le confort et la sécurité de nos clients à Tunis.",
      visionTitle: "Notre Vision",
      visionText: "Devenir le leader de la location de voitures premium en Tunisie grâce à un service irréprochable."
    },
    contact: {
      title: "Contactez-nous",
      info: "Informations",
      location: "Notre Emplacement",
      sendMessage: "Envoyez un message"
    },
    footer: {
      rights: "Tous droits réservés.",
      links: "Liens Utiles",
      faq: "FAQ",
      terms: "Conditions Générales",
      privacy: "Confidentialité",
      rentalConditions: "Conditions de Location",
      cancellation: "Politique d'Annulation"
    }
  },
  ar: {
    seo: {
      defaultTitle: "كراء سيارات تونس - MAGIC RC | أفضل وكالة تأجير",
      defaultDesc: "تأجير سيارات فاخرة واقتصادية في تونس. خدمة 24/7، تأمين شامل وتسليم سريع. احجز سيارتك الآن مع Magic RC.",
      homeTitle: "كراء سيارات تونس | فاخرة واقتصادية | MAGIC RC",
      homeDesc: "أفضل خدمة كراء سيارات في تونس. أسعار رخيصة لسيارات كليو، مرسيدس، رنج روفر. توصيل لمطار تونس قرطاج.",
      homeKeywords: "كراء سيارات تونس, تأجير سيارات تونس, سيارات للكراء تونس, كراء سيارات رخيص",

      carsTitle: "أسطولنا - تأجير سيارات رخيص في تونس | MAGIC RC",
      carsDesc: "اختر من بين مجموعة واسعة من السيارات للكراء في تونس. سيارات اقتصادية وفاخرة بأفضل الأسعار.",
      carsKeywords: "أنواع سيارات للكراء تونس, كراء مرسيدس تونس, كراء كليو تونس",

      pricingTitle: "أسعار كراء السيارات تونس - شفافة ومناسبة",
      pricingDesc: "تعرف على أسعار تأجير السيارات في تونس. عروض خاصة للفترات الطويلة.",
      pricingKeywords: "أسعار كراء السيارات تونس, تكلفة تأجير سيارة تونس",

      reservationTitle: "احجز سيارتك عبر الإنترنت - تونس | MAGIC RC",
      reservationDesc: "حجز سيارات آمن وسريع في تونس. تأكيد فوري ودفع آمن.",
      reservationKeywords: "حجز سيارة تونس, موقع كراء سيارات تونس",

      aboutTitle: "من نحن - وكالة تأجير سيارات تونس | MAGIC RC",
      aboutDesc: "Magic RC: شريكك الموثوق لتأجير السيارات في تونس. خدمة ممتازة وأسعار تنافسية.",
      aboutKeywords: "وكالة كراء سيارات تونس, أفضل شركة تأجير سيارات",

      contactTitle: "اتصل بـ MAGIC RC - كراء سيارات مونبليزير",
      contactDesc: "تواصل معنا لاستئجار سيارة في تونس. هاتف، واتساب وعنوان في مونبليزير.",
      contactKeywords: "رقم هاتف كراء سيارات تونس, عنوان Magic RC",

      faqTitle: "الأسئلة الشائعة - كراء سيارات تونس",
      faqDesc: "إجابات على أسئلتكم حول كراء السيارات في تونس: التأمين، الوديعة، المطار.",

      termsTitle: "الشروط والأحكام - MAGIC RC",
      termsDesc: "شروط وأحكام تأجير السيارات مع Magic RC.",

      privacyTitle: "سياسة الخصوصية - MAGIC RC",
      privacyDesc: "حماية بياناتك الشخصية عند استئجار سيارة في تونس.",

      rentalConditionsTitle: "شروط التأجير - MAGIC RC",
      rentalConditionsDesc: "تعرف على شروط كراء السيارات في تونس: العمر، رخصة القيادة والوثائق.",

      cancellationTitle: "سياسة الإلغاء والاسترداد - MAGIC RC",
      cancellationDesc: "شروط إلغاء مرنة لتأجير السيارات في تونس."
    },
    nav: {
      home: "الرئيسية",
      cars: "سياراتنا",
      pricing: "الأسعار",
      reservation: "حجز",
      about: "من نحن",
      contact: "اتصل بنا"
    },
    hero: {
      title: "تأجير سيارات فاخرة في تونس",
      subtitle: "موقوثة – بأسعار معقولة – احترافية",
      ctaMain: "احجز الآن",
      ctaSec: "شاهد السيارات"
    },
    whyUs: {
      title: "لماذا تختارنا؟",
      price: "أسعار تنافسية",
      support: "دعم 24/7",
      insurance: "تأمين شامل",
      delivery: "تسليم سريع"
    },
    cars: {
      title: "أسطولنا",
      filterAll: "الكل",
      perDay: "/ يوم",
      book: "احجز",
      details: "تفاصيل"
    },
    pricing: {
      title: "أسعارنا",
      note: "قد تختلف الأسعار حسب الموسم والتوافر.",
      contactForQuote: "طلب عرض سعر"
    },
    reservation: {
      title: "احجز سيارتك",
      form: {
        firstName: "الاسم الأول",
        lastName: "الاسم الأخير",
        phone: "الهاتف",
        email: "البريد الإلكتروني",
        pickupDate: "تاريخ الاستلام",
        returnDate: "تاريخ الإرجاع",
        car: "اختر السيارة",
        message: "رسالة (اختياري)",
        submit: "إرسال الطلب",
        success: "تم إرسال طلبك بنجاح. سيتصل بك فريقنا قريبًا."
      }
    },
    about: {
      title: "عن Magic RC",
      missionTitle: "مهمتنا",
      missionText: "توفير سيارات عالية الجودة لضمان راحة وسلامة عملائنا في تونس.",
      visionTitle: "رؤيتنا",
      visionText: "أن نصبح الرائدين في تأجير السيارات الفاخرة في تونس من خلال خدمة لا تشوبها شائبة."
    },
    contact: {
      title: "اتصل بنا",
      info: "معلومات",
      location: "موقعنا",
      sendMessage: "أرسل رسالة"
    },
    footer: {
      rights: "جميع الحقوق محفوظة.",
      links: "روابط مفيدة",
      faq: "أسئلة شائعة",
      terms: "الشروط والأحكام",
      privacy: "سياسة الخصوصية",
      rentalConditions: "شروط التأجير",
      cancellation: "سياسة الإلغاء"
    }
  }
};
