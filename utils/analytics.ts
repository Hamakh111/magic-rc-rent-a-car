
declare global {
  interface Window {
    dataLayer: any[];
    gtag: (...args: any[]) => void;
    fbq: (...args: any[]) => void;
    _fbq: any;
  }
}

// Placeholder IDs - Replace with actual keys in production
export const GA_MEASUREMENT_ID = 'G-XXXXXXXXXX'; 
export const FB_PIXEL_ID = '123456789012345';

/**
 * Initialize Google Analytics (GA4)
 */
export const initGA = () => {
  if (window.gtag) return; // Prevent double init

  const script = document.createElement('script');
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
  script.async = true;
  document.head.appendChild(script);

  window.dataLayer = window.dataLayer || [];
  function gtag(...args: any[]) { window.dataLayer.push(args); }
  window.gtag = gtag;
  gtag('js', new Date());
  gtag('config', GA_MEASUREMENT_ID);
};

/**
 * Initialize Facebook Pixel
 */
export const initPixel = () => {
  if (window.fbq) return; // Prevent double init

  const script = document.createElement('script');
  script.innerHTML = `
    !function(f,b,e,v,n,t,s)
    {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
    n.callMethod.apply(n,arguments):n.queue.push(arguments)};
    if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
    n.queue=[];t=b.createElement(e);t.async=!0;
    t.src=v;s=b.getElementsByTagName(e)[0];
    s.parentNode.insertBefore(t,s)}(window, document,'script',
    'https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', '${FB_PIXEL_ID}');
    fbq('track', 'PageView');
  `;
  document.head.appendChild(script);
};

/**
 * Log Page View
 */
export const logPageView = (url: string) => {
  if (window.gtag) {
    window.gtag('config', GA_MEASUREMENT_ID, {
      page_path: url,
    });
  }
  if (window.fbq) {
    window.fbq('track', 'PageView');
  }
};

/**
 * Log Custom Event
 */
export const logEvent = (category: string, action: string, label?: string) => {
  if (window.gtag) {
    window.gtag('event', action, {
      event_category: category,
      event_label: label,
    });
  }
};

/**
 * Log Standard Pixel Event (e.g., 'Lead', 'Purchase')
 */
export const logPixelEvent = (eventName: string, data?: any) => {
  if (window.fbq) {
    window.fbq('track', eventName, data);
  }
};
