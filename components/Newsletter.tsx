import React, { useState } from 'react';
import { Mail, CheckCircle, Loader2, AlertCircle } from 'lucide-react';
import { subscribeToNewsletter } from '../utils/marketing';
import { validateEmail } from '../utils/security';

const Newsletter: React.FC = () => {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateEmail(email)) {
        setStatus('error');
        return;
    }

    setStatus('loading');
    
    try {
      await subscribeToNewsletter(email);
      setStatus('success');
      setEmail('');
    } catch (error) {
      setStatus('error');
    }
  };

  return (
    <div className="bg-gray-50 border border-gray-200 rounded-lg p-5 mt-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="bg-magic-burgundy p-2 rounded-full shadow-md">
            <Mail className="text-white" size={16} />
        </div>
        <div>
            <h4 className="text-black font-bold text-sm">Join our Newsletter</h4>
            <p className="text-gray-500 text-xs">Get exclusive offers.</p>
        </div>
      </div>

      {status === 'success' ? (
          <div className="flex items-center gap-2 text-green-600 bg-green-50 p-3 rounded-lg border border-green-200 animate-fade-in">
              <CheckCircle size={18} />
              <span className="font-bold text-xs">Subscribed successfully!</span>
          </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-2">
            <div className="relative w-full">
              <input 
                  type="email" 
                  placeholder="Enter your email" 
                  className={`w-full bg-white border ${status === 'error' ? 'border-red-500' : 'border-gray-300'} rounded px-3 py-2 text-black text-sm focus:border-magic-burgundy focus:ring-1 focus:ring-magic-burgundy outline-none transition-all placeholder:text-gray-400`}
                  value={email}
                  onChange={(e) => {
                      setEmail(e.target.value);
                      if(status === 'error') setStatus('idle');
                  }}
              />
              {status === 'error' && <AlertCircle className="absolute right-2 top-2.5 text-red-500" size={16} />}
            </div>
            <button 
                type="submit" 
                disabled={status === 'loading'}
                className="w-full bg-black text-white font-bold py-2 rounded hover:bg-magic-burgundy transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center text-xs uppercase tracking-wider"
            >
                {status === 'loading' ? <Loader2 className="animate-spin" size={16} /> : 'Join'}
            </button>
        </form>
      )}
    </div>
  );
};

export default Newsletter;