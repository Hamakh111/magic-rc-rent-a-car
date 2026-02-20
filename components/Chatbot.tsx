import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { MessageCircle, Send, Minimize2, Sparkles, ShieldCheck, ChevronRight } from 'lucide-react';
import { COMPANY_INFO, CARS } from '../constants';
import { sanitizeInput } from '../utils/security';
import Logo from './Logo';

interface Message {
  id: number;
  text: string;
  sender: 'bot' | 'user';
  actions?: QuickAction[];
  timestamp: Date;
}

interface QuickAction {
  label: string;
  value: string;
  type: 'text' | 'link' | 'navigate';
  target?: string;
}

const Chatbot: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  // Lead Capture State
  const [captureState, setCaptureState] = useState<'idle' | 'name' | 'phone' | 'dates'>('idle');
  const [leadData, setLeadData] = useState({ name: '', phone: '', dates: '' });

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const navigate = useNavigate();

  // Smart Triggers
  useEffect(() => {
    // 1. Initial Greeting (Tounsi)
    if (messages.length === 0) {
      setTimeout(() => {
        addBotMessage(
          "Salem! 👋 Marhba bik fi MAGIC RC. \nAna l'assistant virtuel mte3ek. Chnowa najem n3awnek lyoum?",
          [
            { label: "Chouf les voitures 🚗", value: "Show me cars", type: 'navigate', target: '/cars' },
            { label: "Les Prix 💰", value: "Pricing", type: 'navigate', target: '/pricing' },
            { label: "Nheb nakri 📅", value: "I want to book", type: 'text' },
            { label: "WhatsApp / Tel 📞", value: "Contact Support", type: 'link', target: "https://wa.me/21625555394" }
          ]
        );
        setUnreadCount(1);
      }, 2000);
    }

    // 2. Auto-open after 30s if idle
    const idleTimer = setTimeout(() => {
      if (!isOpen && !hasInteracted) {
        setIsOpen(true);
        addBotMessage("Mazelt tlawj? 👀 3anna kraheb ndhaf barcha pour ton séjour fi Tunis!");
      }
    }, 30000);

    return () => clearTimeout(idleTimer);
  }, [hasInteracted]);

  // Context-aware triggers based on URL
  useEffect(() => {
    if (isOpen) return;

    if (location.pathname === '/pricing') {
      const timer = setTimeout(() => {
        addBotMessage("T7eb devis sur mesure? Wala long durée? Ab3thelna message! 💬");
        setUnreadCount(prev => prev + 1);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [location.pathname]);

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping, isOpen]);

  const toggleChat = () => {
    setIsOpen(!isOpen);
    if (!isOpen) {
      setHasInteracted(true);
      setUnreadCount(0);
    }
  };

  const addBotMessage = (text: string, actions?: QuickAction[]) => {
    setIsTyping(true);
    setTimeout(() => {
      setMessages(prev => [...prev, {
        id: Date.now() + Math.random(),
        text,
        sender: 'bot',
        actions,
        timestamp: new Date()
      }]);
      setIsTyping(false);
    }, 1000); // Simulate "thinking" delay
  };

  const addUserMessage = (text: string) => {
    setMessages(prev => [...prev, {
      id: Date.now() + Math.random(),
      text,
      sender: 'user',
      timestamp: new Date()
    }]);
    setHasInteracted(true);
  };

  const handleAction = (action: QuickAction) => {
    if (action.type === 'navigate' && action.target) {
      navigate(action.target);
      if (window.innerWidth < 768) setIsOpen(false); // Close on mobile after nav
    } else if (action.type === 'link' && action.target) {
      window.open(action.target, '_blank');
    } else {
      processInput(action.value);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;
    processInput(inputValue);
    setInputValue('');
  };

  // --- THE BRAIN: TOUNSI LOGIC PROCESSOR ---
  const processInput = (text: string) => {
    const cleanText = sanitizeInput(text);
    addUserMessage(cleanText);
    const lowerText = cleanText.toLowerCase();

    // 1. URGENT / EMERGENCY HANDLER
    if (lowerText.includes('urgent') || lowerText.includes('zrb') || lowerText.includes('panne') || lowerText.includes('accident') || lowerText.includes('kalemni') || lowerText.includes('call')) {
      addBotMessage(
        "Ey, ahna houni! 📞\nKan l7keya urgente, kalamna taw direct 3ala Si Jihed wala Si Khaled, wala ab3thelna WhatsApp.",
        [
          { label: "Appeler Jihed 📞", value: "call", type: 'link', target: `tel:${COMPANY_INFO.phone1}` },
          { label: "WhatsApp Direct 💬", value: "whatsapp", type: 'link', target: "https://wa.me/21625555394" }
        ]
      );
      return;
    }

    // 2. LEAD CAPTURE FLOW
    if (captureState !== 'idle') {
      handleLeadCapture(cleanText);
      return;
    }

    // 3. BOOKING INTENT (Tounsi keywords)
    if (lowerText.includes('book') || lowerText.includes('nheb') || lowerText.includes('nakri') || lowerText.includes('reservation') || lowerText.includes('dispo')) {
      setCaptureState('name');
      addBotMessage("Marhba bik! 😍 N3awnouk b surour. \nJuste 9olli, chnowa esmek lkarim?");
      return;
    }

    // 4. PRICING QUESTIONS
    if (lowerText.includes('price') || lowerText.includes('prix') || lowerText.includes('soum') || lowerText.includes('bkadech') || lowerText.includes('flous')) {
      addBotMessage(
        "Les prix mta3na yabdeou men 70 TND/nhar pour les voitures économiques (kima Clio, Picanto). \n\n3anna remise 5% kan tekri plus que 3 jours! 📉",
        [
          { label: "Chouf les prix 💰", value: "pricing", type: 'navigate', target: '/pricing' },
          { label: "Demander devis 📝", value: "quote", type: 'navigate', target: '/contact' }
        ]
      );
      return;
    }

    // 5. CAR AVAILABILITY
    if (lowerText.includes('car') || lowerText.includes('voiture') || lowerText.includes('kraheb') || lowerText.includes('karhba') || lowerText.includes('auto')) {
      const carNames = CARS.slice(0, 2).map(c => c.name).join(', ');
      addBotMessage(
        `3anna flottes 7louwa barcha: ${carNames} w barcha 7ajet Luxe w SUV. \nKol chay ndhif w jdid! ✨`,
        [{ label: "Chouf l'flotte lkol 🚘", value: "cars", type: 'navigate', target: '/cars' }]
      );
      return;
    }

    // 6. DOCUMENTS / REQS (FAQ)
    if (lowerText.includes('document') || lowerText.includes('wre9') || lowerText.includes('permis') || lowerText.includes('omr') || lowerText.includes('age')) {
      addBotMessage(
        "📝 Besbes, lezem:\n- Permis de conduire (fayt 2 ans)\n- CIN wala Passeport\n- Age minimum: 25 ans\n\nSahlouha 3lik!",
        [{ label: "Chouf les conditions", value: "conditions", type: 'navigate', target: '/conditions' }]
      );
      return;
    }

    // 7. DEPOSIT (FAQ)
    if (lowerText.includes('deposit') || lowerText.includes('caution') || lowerText.includes('daman') || lowerText.includes('assurance')) {
      addBotMessage(
        "Ey, fama caution (deposit) obligataire bech nethanew 3lik w 3al karhba. \nTnajem tkhales'ha Cash wala Carte Bancaire. Tarja3lek kif traja3 lkarhba labes.",
        [{ label: "Plus de détails", value: "contact", type: 'navigate', target: '/contact' }]
      );
      return;
    }

    // 8. LOCATION / DELIVERY
    if (lowerText.includes('location') || lowerText.includes('win') || lowerText.includes('place') || lowerText.includes('aeroport') || lowerText.includes('delivery')) {
      addBotMessage(
        "📍 Ahna fi Mon Plaisir, Tunis (ba7dha Bab Bhar). \n✈️ W najmounjiboulek lkarhba l'aéroport Tunis Carthage BLACH (Gratuit)!",
        [{ label: "Voir Map 🗺️", value: "map", type: 'navigate', target: '/contact' }]
      );
      return;
    }

    // DEFAULT FALLBACK (Polite Tounsi)
    addBotMessage(
      "Samahni, mafhemtekch b'gdé. 🤔 \nTnajem t3awed tfsarli? Wala kalamna direct WhatsApp ashel.",
      [
        { label: "WhatsApp Direct 💬", value: "whatsapp", type: 'link', target: "https://wa.me/21625555394" },
        { label: "Voir les voitures 🚗", value: "cars", type: 'navigate', target: '/cars' }
      ]
    );
  };

  const handleLeadCapture = (text: string) => {
    if (captureState === 'name') {
      setLeadData(prev => ({ ...prev, name: text }));
      setCaptureState('phone');
      addBotMessage(`Metcharfin si ${text}. ✨ \n3aychek a3tini numrou telephonek bech nkelmouk?`);
    } else if (captureState === 'phone') {
      setLeadData(prev => ({ ...prev, phone: text }));
      setCaptureState('dates');
      addBotMessage("C'est noté. 📝 \nWa9tech t7eb tekri (Date debut / fin)?");
    } else if (captureState === 'dates') {
      setLeadData(prev => ({ ...prev, dates: text }));
      setCaptureState('idle');

      // Log lead for admin (Simulation)
      console.log("🔥 NEW LEAD CAPTURED:", { ...leadData, dates: text });

      addBotMessage(
        "Ya3tik essa7a! 👌 \nSajalt l'info 3andi. Taw ykalamok l'équipe mta3na (Jihed wala Khaled) bech yconfirmew m3ak disponibilité.\n\nSinon, tnajem tkamel reservation taw taw 3al site:",
        [{ label: "Kamel Reservation 🏁", value: "reserve", type: 'navigate', target: '/reservation' }]
      );
    }
  };

  return (
    <>
      {/* Floating Button */}
      <div
        className={`fixed z-[60] bottom-24 md:bottom-6 right-6 flex flex-col items-end gap-2 transition-all duration-300 ${isOpen ? 'scale-0 opacity-0' : 'scale-100 opacity-100'}`}
      >
        {/* Tooltip / Notification Bubble */}
        <div
          className={`bg-white px-4 py-2 rounded-lg shadow-xl border border-gray-100 text-sm font-medium text-gray-800 transition-all duration-300 origin-bottom-right mb-2 flex items-center gap-2 ${unreadCount > 0 || isHovered ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'}`}
        >
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
          </span>
          {unreadCount > 0 ? `${unreadCount} message(s)` : "Hachtek b'karhba?"}
        </div>

        <button
          onClick={toggleChat}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          className="bg-magic-burgundy text-white p-4 rounded-full shadow-2xl hover:bg-[#600018] transition-transform hover:scale-110 flex items-center justify-center relative"
        >
          <MessageCircle size={28} />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-white">
              {unreadCount}
            </span>
          )}
        </button>
      </div>

      {/* Chat Window */}
      <div
        className={`fixed z-[70] bottom-0 right-0 md:bottom-6 md:right-6 w-full md:w-[380px] h-[100dvh] md:h-[600px] bg-white md:rounded-2xl shadow-2xl flex flex-col transition-all duration-300 origin-bottom-right border border-gray-200 overflow-hidden ${isOpen ? 'scale-100 opacity-100' : 'scale-0 opacity-0 pointer-events-none'}`}
      >
        {/* Header */}
        {/* Header - Upgraded with gradient */}
        <div className="bg-gradient-to-r from-magic-burgundy to-[#600018] p-4 flex items-center justify-between text-white shadow-lg flex-shrink-0 relative overflow-hidden">
          {/* Decorative shine */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-2xl transform translate-x-10 -translate-y-10"></div>

          <div className="flex items-center gap-3 relative z-10">
            {/* Logo background changed to solid WHITE as requested */}
            <div className="bg-white p-2 rounded-full relative shadow-md border-2 border-white/20">
              <Logo variant="dark" className="scale-75 origin-center w-20" />
              <span className="absolute bottom-0 right-0 block h-3 w-3 rounded-full ring-2 ring-white bg-green-500 shadow-sm animate-pulse"></span>
            </div>
            <div>
              <h3 className="font-bold text-sm tracking-wide">Magic Assistant 🇹🇳</h3>
              <p className="text-[10px] text-gray-200/90 flex items-center gap-1 font-medium">
                <Sparkles size={10} className="text-yellow-300" /> Online Now
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 relative z-10">
            <button
              onClick={toggleChat}
              className="p-2 hover:bg-white/20 rounded-full transition-all duration-200 active:scale-95"
              title="Minimize Chat"
            >
              <Minimize2 size={18} />
            </button>
          </div>
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 bg-gray-50 space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col max-w-[85%] ${msg.sender === 'user' ? 'ml-auto items-end' : 'items-start'}`}
            >
              <div
                className={`px-4 py-3 rounded-2xl text-sm shadow-sm leading-relaxed whitespace-pre-line ${msg.sender === 'user'
                  ? 'bg-magic-burgundy text-white rounded-br-none'
                  : 'bg-white text-gray-800 rounded-bl-none border border-gray-100'
                  }`}
              >
                {msg.text}
              </div>

              {/* Quick Actions */}
              {msg.actions && (
                <div className="flex flex-wrap gap-2 mt-3 animate-fade-in-up">
                  {msg.actions.map((action, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleAction(action)}
                      className="text-xs bg-white border border-magic-burgundy text-magic-burgundy px-3 py-1.5 rounded-full hover:bg-magic-burgundy hover:text-white transition-all font-medium flex items-center gap-1 shadow-sm"
                    >
                      {action.label}
                      {action.type === 'navigate' && <ChevronRight size={10} />}
                    </button>
                  ))}
                </div>
              )}

              <span className="text-[10px] text-gray-400 mt-1 px-1">
                {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          ))}

          {isTyping && (
            <div className="flex items-center gap-2 text-gray-400 text-xs ml-2 animate-pulse">
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-100"></div>
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-200"></div>
              Yekteb...
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        {/* Input Area - Upgraded */}
        <div className="p-4 bg-white border-t border-gray-100 flex-shrink-0 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.02)] z-20">
          <form onSubmit={handleSubmit} className="flex items-center gap-3 relative">
            <input
              type="text"
              placeholder="Ahki m3ana..."
              className="flex-1 bg-gray-50 border border-gray-200 rounded-full px-5 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-magic-burgundy/20 focus:border-magic-burgundy transition-all pr-4 shadow-inner placeholder:text-gray-400"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
            />
            <button
              type="submit"
              className={`p-3 rounded-full text-white transition-all duration-300 shadow-md flex-shrink-0 flex items-center justify-center ${inputValue.trim()
                ? 'bg-gradient-to-br from-magic-burgundy to-[#800020] hover:scale-110 hover:shadow-lg translate-y-0 opacity-100'
                : 'bg-gray-200 cursor-not-allowed translate-y-1 opacity-80'
                }`}
              disabled={!inputValue.trim()}
            >
              <Send size={18} className={inputValue.trim() ? "ml-0.5" : ""} />
            </button>
          </form>
          <div className="text-center mt-3">
            <p className="text-[10px] text-gray-400 flex items-center justify-center gap-1.5 opacity-80">
              <ShieldCheck size={10} className="text-green-500" />
              <span className="font-medium tracking-wide text-[9px] uppercase">Magic RC Secure Chat</span>
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

export default Chatbot;