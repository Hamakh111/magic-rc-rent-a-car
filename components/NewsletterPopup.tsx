import React, { useState, useEffect } from 'react';
import { X, Mail, Gift } from 'lucide-react';
import { subscribeToNewsletter } from '../utils/marketing';
import { validateEmail } from '../utils/security';
import { logEvent } from '../utils/analytics';

const NewsletterPopup: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success'>('idle');

  useEffect(() => {
    // Show popup after 12 seconds if not already subscribed/dismissed
    const hasSeen = localStorage.getItem('magic_newsletter_seen');
    if (!hasSeen) {
      const timer = setTimeout(() => {
        setIsOpen(true);
        logEvent('Marketing', 'Popup Shown', 'Newsletter');
      }, 12000);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleClose = () => {
    setIsOpen(false);
    localStorage.setItem('magic_newsletter_seen', 'true');
    logEvent('Marketing', 'Popup Dismissed', 'Newsletter');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateEmail(email)) return;
    
    setStatus('loading');
    await subscribeToNewsletter(email);
    setStatus('success');
    
    // Track Lead Generation
    logEvent('Marketing', 'Lead Captured', 'Newsletter Popup');
    if (window.fbq) window.fbq('track', 'Lead');

    localStorage.setItem('magic_newsletter_seen', 'true');
    setTimeout(() => setIsOpen(false), 5000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-white rounded-lg shadow-2xl max-w-md w-full relative overflow-hidden flex flex-col md:flex-row border-t-4 border-magic-burgundy">
        <button onClick={handleClose} className="absolute top-2 right-2 p-1 bg-gray-100 rounded-full hover:bg-gray-200 z-10 transition-colors">
          <X size={20} className="text-gray-500" />
        </button>
        
        <div className="p-8 w-full text-center">
          {status === 'success' ? (
             <div className="py-8">
               <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce">
                 <Gift className="text-green-600" size={32} />
               </div>
               <h3 className="text-2xl font-bold text-gray-900 mb-2">Welcome Aboard!</h3>
               <p className="text-gray-600 mb-4">Your 10% discount code:</p>
               <div className="bg-gray-100 border-2 border-dashed border-gray-300 p-3 rounded-lg">
                 <span className="font-mono font-bold text-xl text-magic-burgundy tracking-widest">MAGIC10</span>
               </div>
             </div>
          ) : (
             <>
               <div className="w-16 h-16 bg-magic-burgundy/10 rounded-full flex items-center justify-center mx-auto mb-4">
                 <Mail className="text-magic-burgundy" size={32} />
               </div>
               <h2 className="text-2xl font-bold text-gray-900 mb-2">Unlock 10% OFF</h2>
               <p className="text-gray-600 mb-6 text-sm">Subscribe to our newsletter and get a special discount on your first rental in Tunis. Don't miss out!</p>
               
               <form onSubmit={handleSubmit} className="space-y-3">
                 <input 
                   type="email" 
                   placeholder="Enter your email" 
                   className="w-full border border-gray-300 rounded px-4 py-3 focus:border-magic-burgundy focus:ring-1 focus:ring-magic-burgundy outline-none transition-all"
                   value={email}
                   onChange={(e) => setEmail(e.target.value)}
                   required
                 />
                 <button 
                   type="submit" 
                   className="w-full bg-magic-burgundy text-white font-bold py-3 rounded hover:bg-[#600018] transition-colors flex items-center justify-center gap-2 shadow-lg"
                   disabled={status === 'loading'}
                 >
                   {status === 'loading' ? 'Subscribing...' : 'Get My Discount'}
                 </button>
               </form>
               <p className="text-[10px] text-gray-400 mt-4 flex items-center justify-center gap-1">
                 We respect your privacy. Unsubscribe anytime.
               </p>
             </>
          )}
        </div>
      </div>
    </div>
  );
};

export default NewsletterPopup;