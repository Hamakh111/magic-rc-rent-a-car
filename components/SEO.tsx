
import React, { useEffect } from 'react';
import { COMPANY_INFO } from '../constants';
import { useLocation } from 'react-router-dom';

interface SEOProps {
  title: string;
  description: string;
  keywords?: string;
  image?: string;
  lang: 'fr' | 'ar';
  structuredData?: object; // Allow page-specific schema
}

const SEO: React.FC<SEOProps> = ({ title, description, keywords, image, lang, structuredData }) => {
  const location = useLocation();
  const canonicalUrl = `${COMPANY_INFO.websiteUrl}/#${location.pathname}`;
  const defaultImage = "https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&q=80&w=1920";

  useEffect(() => {
    // 1. Update Document Title
    document.title = title;

    // 2. Helper to update/create meta tags
    const updateMeta = (name: string, content: string) => {
      let element = document.querySelector(`meta[name="${name}"]`);
      if (!element) {
        element = document.createElement('meta');
        element.setAttribute('name', name);
        document.head.appendChild(element);
      }
      element.setAttribute('content', content);
    };

    const updateOG = (property: string, content: string) => {
      let element = document.querySelector(`meta[property="${property}"]`);
      if (!element) {
        element = document.createElement('meta');
        element.setAttribute('property', property);
        document.head.appendChild(element);
      }
      element.setAttribute('content', content);
    };

    // 3. Update Standard Meta Tags
    updateMeta('description', description);
    
    // Use provided keywords or a robust default set targeted at Tunis car rental
    const defaultKeywords = 'Location voiture Tunis, Rent a car Tunis, Car rental Tunisia, Location voiture pas cher Tunis, Luxury car rental Tunis, Agence location voiture Tunisie';
    updateMeta('keywords', keywords || defaultKeywords);
    
    // 4. Update Open Graph Tags
    updateOG('og:title', title);
    updateOG('og:description', description);
    updateOG('og:image', image || defaultImage);
    updateOG('og:url', canonicalUrl);
    updateOG('og:type', 'website');
    updateOG('og:locale', lang === 'fr' ? 'fr_TN' : 'ar_TN');
    updateOG('og:site_name', COMPANY_INFO.name);

    // 5. Inject JSON-LD (Structured Data)
    // Default LocalBusiness Schema
    const baseSchema = {
      "@context": "https://schema.org",
      "@type": "AutoRental",
      "name": COMPANY_INFO.name,
      "image": image || defaultImage,
      "@id": COMPANY_INFO.websiteUrl,
      "url": COMPANY_INFO.websiteUrl,
      "telephone": COMPANY_INFO.phone1,
      "email": COMPANY_INFO.email,
      "priceRange": "$$",
      "address": {
        "@type": "PostalAddress",
        "streetAddress": "Espace Tunis H bureau H3-1, Mon Plaisir, Bab Bhar",
        "addressLocality": "Tunis",
        "postalCode": "1073",
        "addressCountry": "TN"
      },
      "geo": {
        "@type": "GeoCoordinates",
        "latitude": 36.8122, 
        "longitude": 10.1815
      },
      "openingHoursSpecification": {
        "@type": "OpeningHoursSpecification",
        "dayOfWeek": [
          "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"
        ],
        "opens": "00:00",
        "closes": "23:59"
      },
      "description": description,
      "areaServed": "Tunis"
    };

    // Merge with page-specific structured data if provided
    const finalSchema = structuredData ? { ...baseSchema, ...structuredData } : baseSchema;

    let script = document.querySelector('#seo-json-ld');
    if (!script) {
      script = document.createElement('script');
      script.id = 'seo-json-ld';
      script.setAttribute('type', 'application/ld+json');
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(finalSchema);

  }, [title, description, keywords, image, lang, canonicalUrl, structuredData]);

  return null;
};

export default SEO;
