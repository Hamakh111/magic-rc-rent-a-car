import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { TRANSLATIONS } from '../constants';
import { Language, Car } from '../types';
import { getCars, checkAvailability, checkAllColorsAvailability, createBooking, getReviews, validatePromoCode, Review, Promotion, ColorAvailability } from '../services/api';
import { Calendar, User, Mail, Phone, CarFront, AlertCircle, CheckCircle, Calculator, Info, ShieldCheck, Lock, RefreshCw, Server, Shield, Eye, Loader2, ChevronUp, ChevronDown, Star, MessageCircle, Tag } from 'lucide-react';
import { sanitizeInput, validateEmail, validatePhone, RateLimiter } from '../utils/security';
import SEO from '../components/SEO';
import OptimizedImage from '../components/OptimizedImage';
import { logEvent, logPixelEvent } from '../utils/analytics';

interface ReservationProps {
  lang: Language;
}

const Reservation: React.FC<ReservationProps> = ({ lang }) => {
  const t = TRANSLATIONS[lang];
  const location = useLocation();
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const rateLimiter = useRef(new RateLimiter(30));

  const [cars, setCars] = useState<Car[]>([]);
  const [selectedCarId, setSelectedCarId] = useState<string>('');
  const [selectedImage, setSelectedImage] = useState<string>('');
  const [pickupDate, setPickupDate] = useState<string>('');
  const [returnDate, setReturnDate] = useState<string>('');
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    message: ''
  });

  const [captcha, setCaptcha] = useState({ num1: 0, num2: 0, answer: 0 });
  const [captchaInput, setCaptchaInput] = useState('');
  const [securityError, setSecurityError] = useState<string | null>(null);

  const [totalPrice, setTotalPrice] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const [discount, setDiscount] = useState<number>(0);
  const [seasonalSurcharge, setSeasonalSurcharge] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);
  const [isAvailable, setIsAvailable] = useState<boolean>(true);
  const [checkingAvailability, setCheckingAvailability] = useState(false);

  // New Features State
  const [reviews, setReviews] = useState<Review[]>([]);
  const [promoCode, setPromoCode] = useState('');
  const [activePromo, setActivePromo] = useState<Promotion | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);
  const [promoLoading, setPromoLoading] = useState(false);

  // Mobile Summary Toggle
  const [showMobileSummary, setShowMobileSummary] = useState(false);

  // Color Selection State
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [selectedColorHex, setSelectedColorHex] = useState<string | null>(null);
  const [colorAvailabilities, setColorAvailabilities] = useState<ColorAvailability[]>([]);
  const [checkingColors, setCheckingColors] = useState(false);

  const [viewers, setViewers] = useState(2);

  // Fetch cars on mount
  useEffect(() => {
    getCars().then(setCars);
    generateCaptcha();
    const params = new URLSearchParams(location.search);
    const carId = params.get('car');
    if (carId) setSelectedCarId(carId);

    const interval = setInterval(() => {
      setViewers(prev => Math.max(1, prev + Math.floor(Math.random() * 3) - 1));
    }, 5000);
    return () => clearInterval(interval);
  }, [location]);

  // Update selected image when car selection changes
  useEffect(() => {
    const car = cars.find(c => c.id.toString() === selectedCarId.toString());
    if (car) {
      setSelectedImage(car.image);
      // Reset color selection when car changes
      setSelectedColor(null);
      setSelectedColorHex(null);
      setColorAvailabilities([]);
      // Fetch Reviews
      getReviews(selectedCarId).then(setReviews);
    }
  }, [selectedCarId, cars]);

  // Safely parse a date string to avoid timezone/locale issues
  const parseDate = (dateStr: string): Date | null => {
    if (!dateStr) return null;

    let year: number, month: number, day: number;

    if (dateStr.includes('-')) {
      const parts = dateStr.split('-');
      if (parts.length !== 3) return null;
      year = parseInt(parts[0], 10);
      month = parseInt(parts[1], 10) - 1;
      day = parseInt(parts[2], 10);
    } else if (dateStr.includes('/')) {
      const parts = dateStr.split('/');
      if (parts.length !== 3) return null;
      day = parseInt(parts[0], 10);
      month = parseInt(parts[1], 10) - 1;
      year = parseInt(parts[2], 10);
    } else {
      return null;
    }

    if (isNaN(year) || isNaN(month) || isNaN(day)) return null;
    if (year < 2020 || year > 2100) return null;

    const date = new Date(year, month, day);
    date.setHours(0, 0, 0, 0);
    if (date.getFullYear() !== year || date.getMonth() !== month || date.getDate() !== day) return null;
    return date;
  };

  // Handle availability check
  useEffect(() => {
    const check = async () => {
      setError(null);
      setIsAvailable(true);
      setTotalPrice(0);
      setDuration(0);
      setSeasonalSurcharge(0);

      if (!selectedCarId || !pickupDate || !returnDate) return;

      const start = parseDate(pickupDate);
      const end = parseDate(returnDate);

      if (!start || !end) {
        setError("Invalid date format. Please select valid dates.");
        return;
      }

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (start < today) {
        setError("Pickup date cannot be in the past.");
        return;
      }
      if (end <= start) {
        setError("Return date must be after pickup date.");
        return;
      }

      // Check DB Availability (general)
      setCheckingAvailability(true);
      const available = await checkAvailability(selectedCarId, pickupDate, returnDate);
      setCheckingAvailability(false);

      if (!available) {
        setIsAvailable(false);
        setError("This car is already booked for the selected dates. Please choose another car or date.");
        return;
      }

      // Check per-color availability if car has colors
      const car = cars.find(c => c.id.toString() === selectedCarId.toString());
      if (car && car.colors && car.colors.length > 0) {
        setCheckingColors(true);
        const colorResults = await checkAllColorsAvailability(selectedCarId, car.colors, pickupDate, returnDate);
        setColorAvailabilities(colorResults);
        setCheckingColors(false);

        // If the previously selected color is no longer available, reset it
        if (selectedColor) {
          const selColor = colorResults.find(c => c.name === selectedColor);
          if (selColor && !selColor.available) {
            setSelectedColor(null);
            setSelectedColorHex(null);
          }
        }
      } else {
        setColorAvailabilities([]);
      }

      const diffTime = end.getTime() - start.getTime();
      const days = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (days <= 0) {
        setError("Return date must be after pickup date.");
        return;
      }

      setDuration(days);

      if (car && car.price > 0) {
        let currentDiscount = 0;
        if (days >= 30) currentDiscount = 0.20;
        else if (days >= 7) currentDiscount = 0.15;
        else if (days >= 3) currentDiscount = 0.05;

        // Seasonal surcharge: summer months (June, July, August)
        let surcharge = 0;
        const startMonth = start.getMonth(); // 0-indexed
        if (startMonth >= 5 && startMonth <= 7) {
          surcharge = 0.10; // 10% summer surcharge
        }

        setDiscount(currentDiscount);
        setSeasonalSurcharge(surcharge);

        const baseRate = days * car.price;
        const surchargeAmount = Math.round(baseRate * surcharge);
        const discountAmount = Math.round((baseRate + surchargeAmount) * currentDiscount);
        setTotalPrice(baseRate + surchargeAmount - discountAmount);
      }
    };

    const timeout = setTimeout(check, 500); // Debounce
    return () => clearTimeout(timeout);
  }, [selectedCarId, pickupDate, returnDate, cars]);

  const generateCaptcha = () => {
    const num1 = Math.floor(Math.random() * 10) + 1;
    const num2 = Math.floor(Math.random() * 10) + 1;
    setCaptcha({ num1, num2, answer: num1 + num2 });
    setCaptchaInput('');
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    const sanitized = sanitizeInput(value);
    setFormData(prev => ({ ...prev, [name]: sanitized }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSecurityError(null);

    if (!rateLimiter.current.check()) {
      setSecurityError(`Security Rate Limit: Please wait ${rateLimiter.current.getTimeRemaining()}s.`);
      return;
    }

    if (parseInt(captchaInput) !== captcha.answer) {
      setSecurityError("Security verification failed. Please try again.");
      generateCaptcha();
      return;
    }

    if (!validateEmail(formData.email) || !validatePhone(formData.phone)) {
      setSecurityError("Invalid format detected.");
      return;
    }

    if (error || !isAvailable) return;

    setIsSubmitting(true);

    try {
      await createBooking({
        carId: selectedCarId,
        customerName: `${sanitizeInput(formData.firstName)} ${sanitizeInput(formData.lastName)}`,
        customerPhone: sanitizeInput(formData.phone),
        customerEmail: sanitizeInput(formData.email),
        startDate: pickupDate,
        endDate: returnDate,
        totalPrice: totalPrice,
        selectedColor: selectedColor || undefined,
        selectedColorHex: selectedColorHex || undefined
      });

      logEvent('Reservation', 'Complete', `Car ID: ${selectedCarId}, Price: ${totalPrice}`);
      logPixelEvent('Lead', {
        value: totalPrice,
        currency: 'TND',
        content_name: cars.find(c => c.id.toString() === selectedCarId)?.name,
        content_category: 'Car Rental'
      });

      rateLimiter.current.record();
      setSubmitted(true);
      window.scrollTo(0, 0);
    } catch (err: any) {
      setError(err.message || "Booking failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedCar = cars.find(c => c.id.toString() === selectedCarId.toString());

  if (submitted) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center pt-20 px-4">
        <SEO title="Confirmation - MAGIC RC" description="Booking Confirmation" lang={lang} />
        <div className="bg-white p-8 rounded-2xl border border-green-500/30 max-w-lg w-full text-center shadow-xl animate-fade-in-up">
          <div className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="text-green-500 w-10 h-10" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Reservation Confirmed!</h2>
          <p className="text-gray-600 mb-6">{t.reservation.form.success}</p>
          <div className="flex flex-col gap-4">
            <button
              onClick={() => {
                const message = `Hello, I've just booked the ${cars.find(c => c.id.toString() === selectedCarId)?.name} for ${pickupDate} to ${returnDate}. Can you confirm?`;
                window.open(`https://wa.me/21650505050?text=${encodeURIComponent(message)}`, '_blank');
              }}
              className="bg-[#25D366] text-white font-bold py-4 px-8 rounded-lg hover:bg-[#128C7E] transition-colors w-full uppercase tracking-widest shadow-lg flex items-center justify-center gap-2"
            >
              <MessageCircle size={20} /> Confirm via WhatsApp
            </button>
            <button
              onClick={() => {
                setSubmitted(false);
                setPickupDate('');
                setReturnDate('');
                setFormData({ firstName: '', lastName: '', email: '', phone: '', message: '' });
                generateCaptcha();
              }}
              className="bg-black text-white font-bold py-4 px-8 rounded-lg hover:bg-gray-800 transition-colors w-full uppercase tracking-widest shadow-lg"
            >
              Book Another Car
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-magic-beige pt-24 pb-24 md:pt-28 md:pb-20">
      <SEO
        title={t.seo.reservationTitle}
        description={t.seo.reservationDesc}
        keywords={t.seo.reservationKeywords}
        lang={lang}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-4xl font-heading font-bold text-black mb-4">{t.reservation.title}</h1>
          <div className="flex items-center justify-center gap-4 text-green-600 text-xs md:text-sm font-medium bg-green-50 w-fit mx-auto px-4 py-2 rounded-full border border-green-100 shadow-sm">
            <div className="flex items-center gap-2">
              <Lock size={14} />
              <span>SSL Secure</span>
            </div>
            <div className="h-4 w-px bg-green-200"></div>
            <div className="flex items-center gap-2">
              <ShieldCheck size={14} />
              <span>Protected</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          <div className="lg:col-span-2 order-2 lg:order-1">
            <form onSubmit={handleSubmit} className="bg-white p-6 md:p-8 rounded-xl border border-gray-200 shadow-xl relative overflow-hidden">
              <div className="absolute -top-10 -right-10 bg-gray-50 w-40 h-40 rounded-full flex items-center justify-center pointer-events-none opacity-50">
                <Lock size={60} className="text-gray-200" />
              </div>

              {securityError && (
                <div className="mb-8 bg-red-50 border border-red-200 p-4 rounded-lg flex items-center gap-3 text-red-700 animate-pulse">
                  <AlertCircle size={20} />
                  <span>{securityError}</span>
                </div>
              )}

              {error && (
                <div className="mb-8 bg-orange-50 border border-orange-200 p-4 rounded-lg flex items-center gap-3 text-orange-700">
                  <Info size={20} />
                  <span>{error}</span>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 mb-8">
                {/* Personal Info */}
                <div className="space-y-5 md:space-y-6">
                  <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2 border-b border-gray-100 pb-2">
                    <User size={20} className="text-magic-burgundy" /> Personal Details
                  </h3>

                  <div>
                    <label className="block text-gray-500 text-sm mb-2 font-medium">{t.reservation.form.firstName}</label>
                    <input
                      required
                      type="text"
                      name="firstName"
                      autoComplete="given-name"
                      value={formData.firstName}
                      onChange={handleInputChange}
                      className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-black focus:border-magic-burgundy focus:ring-1 focus:ring-magic-burgundy focus:outline-none transition-colors"
                      placeholder="e.g. John"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-500 text-sm mb-2 font-medium">{t.reservation.form.lastName}</label>
                    <input
                      required
                      type="text"
                      name="lastName"
                      autoComplete="family-name"
                      value={formData.lastName}
                      onChange={handleInputChange}
                      className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-black focus:border-magic-burgundy focus:ring-1 focus:ring-magic-burgundy focus:outline-none transition-colors"
                      placeholder="e.g. Doe"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-500 text-sm mb-2 font-medium">{t.reservation.form.email}</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3.5 text-gray-400" size={18} />
                      <input
                        required
                        type="email"
                        name="email"
                        autoComplete="email"
                        inputMode="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        className="w-full bg-gray-50 border border-gray-200 rounded-lg pl-10 pr-4 py-3 text-black focus:border-magic-burgundy focus:ring-1 focus:ring-magic-burgundy focus:outline-none transition-colors"
                        placeholder="john@example.com"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-gray-500 text-sm mb-2 font-medium">{t.reservation.form.phone}</label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-3.5 text-gray-400" size={18} />
                      <input
                        required
                        type="tel"
                        name="phone"
                        autoComplete="tel"
                        inputMode="tel"
                        value={formData.phone}
                        onChange={handleInputChange}
                        className="w-full bg-gray-50 border border-gray-200 rounded-lg pl-10 pr-4 py-3 text-black focus:border-magic-burgundy focus:ring-1 focus:ring-magic-burgundy focus:outline-none transition-colors"
                        placeholder="+216 12 345 678"
                      />
                    </div>
                  </div>
                </div>

                {/* Rental Details */}
                <div className="space-y-5 md:space-y-6">
                  <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2 border-b border-gray-100 pb-2">
                    <CarFront size={20} className="text-magic-burgundy" /> Rental Details
                  </h3>

                  <div>
                    <label className="block text-gray-500 text-sm mb-2 font-medium">{t.reservation.form.car}</label>
                    <select
                      value={selectedCarId}
                      onChange={(e) => setSelectedCarId(e.target.value)}
                      required
                      className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-black focus:border-magic-burgundy focus:ring-1 focus:ring-magic-burgundy focus:outline-none transition-colors appearance-none"
                    >
                      <option value="">Select a car...</option>
                      {cars.filter(c => !c.isComingSoon).map(car => (
                        <option key={car.id} value={car.id}>{car.name} - {car.transmission} ({car.category})</option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-gray-500 text-sm mb-2 font-medium">{t.reservation.form.pickupDate}</label>
                      <div className="relative">
                        <input
                          required
                          type="date"
                          value={pickupDate}
                          min={new Date().toISOString().split('T')[0]}
                          onChange={(e) => setPickupDate(e.target.value)}
                          className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-black focus:border-magic-burgundy focus:ring-1 focus:ring-magic-burgundy focus:outline-none transition-colors"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-gray-500 text-sm mb-2 font-medium">{t.reservation.form.returnDate}</label>
                      <div className="relative">
                        <input
                          required
                          type="date"
                          value={returnDate}
                          min={pickupDate || new Date().toISOString().split('T')[0]}
                          onChange={(e) => setReturnDate(e.target.value)}
                          className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-black focus:border-magic-burgundy focus:ring-1 focus:ring-magic-burgundy focus:outline-none transition-colors"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-gray-500 text-sm mb-2 font-medium">{t.reservation.form.message}</label>
                    <textarea
                      rows={3}
                      name="message"
                      value={formData.message}
                      onChange={handleInputChange}
                      className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-black focus:border-magic-burgundy focus:ring-1 focus:ring-magic-burgundy focus:outline-none transition-colors"
                      placeholder="Any special requests?"
                    ></textarea>
                  </div>

                  {/* === COLOR SELECTOR === */}
                  {selectedCar && selectedCar.colors && selectedCar.colors.length > 0 && pickupDate && returnDate && !error && (
                    <div className="bg-gray-50 border border-gray-200 rounded-xl p-5 mt-2">
                      <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4 flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-magic-burgundy"></div>
                        Select Color
                      </h4>

                      {checkingColors ? (
                        <div className="flex items-center justify-center gap-2 py-4 text-gray-500">
                          <Loader2 className="animate-spin" size={18} />
                          <span className="text-sm">Checking availability per color...</span>
                        </div>
                      ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                          {(colorAvailabilities.length > 0 ? colorAvailabilities : selectedCar.colors.map(c => ({ ...c, available: true }))).map((color, idx) => {
                            const isSelected = selectedColor === color.name;
                            const isAvail = color.available;
                            return (
                              <button
                                key={idx}
                                type="button"
                                disabled={!isAvail}
                                onClick={() => {
                                  if (!isAvail) return;
                                  setSelectedColor(color.name);
                                  setSelectedColorHex(color.hex);
                                  setSelectedImage(color.image);
                                }}
                                className={`relative flex items-center gap-3 p-3 rounded-lg border-2 transition-all duration-200 text-left ${isSelected
                                  ? 'border-magic-burgundy bg-magic-burgundy/5 shadow-md'
                                  : isAvail
                                    ? 'border-gray-200 bg-white hover:border-gray-400 hover:shadow-sm'
                                    : 'border-gray-100 bg-gray-50 opacity-60 cursor-not-allowed'
                                  }`}
                              >
                                {/* Color dot */}
                                <div
                                  className={`w-8 h-8 rounded-full border-2 shrink-0 shadow-inner ${isSelected ? 'border-magic-burgundy ring-2 ring-magic-burgundy/30' : 'border-gray-300'
                                    }`}
                                  style={{ backgroundColor: color.hex }}
                                />
                                <div className="flex-1 min-w-0">
                                  <div className="text-xs font-bold text-gray-900 truncate">{color.name}</div>
                                  <div className={`text-[10px] font-bold uppercase tracking-wider mt-0.5 ${isAvail ? 'text-green-600' : 'text-red-500'
                                    }`}>
                                    {isAvail ? '● Available' : '● Unavailable'}
                                  </div>
                                </div>
                                {/* Selected check */}
                                {isSelected && (
                                  <CheckCircle size={16} className="text-magic-burgundy shrink-0" />
                                )}
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {!selectedColor && !checkingColors && (
                        <p className="text-xs text-orange-600 mt-3 flex items-center gap-1 font-medium">
                          <AlertCircle size={12} />
                          Please select a color to continue booking.
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Security Challenge Section */}
              <div className="bg-gray-50 border border-gray-200 p-6 rounded-lg mb-8">
                <h4 className="text-gray-900 font-bold mb-4 flex items-center gap-2">
                  <Shield className="text-magic-burgundy" size={20} /> Security Verification
                </h4>
                <div className="flex flex-col sm:flex-row items-center gap-4">
                  <div className="bg-white border border-gray-300 text-black px-4 py-2 rounded font-mono font-bold text-lg select-none tracking-widest min-w-[120px] text-center">
                    {captcha.num1} + {captcha.num2} = ?
                  </div>
                  <input
                    type="number"
                    inputMode="numeric"
                    placeholder="Result"
                    value={captchaInput}
                    onChange={(e) => setCaptchaInput(e.target.value)}
                    className="bg-white border border-gray-300 rounded-lg px-4 py-3 text-black focus:border-magic-burgundy focus:ring-1 focus:ring-magic-burgundy focus:outline-none w-full sm:w-32 text-center font-bold text-lg"
                  />
                  <button type="button" onClick={generateCaptcha} className="text-gray-400 hover:text-black p-2 bg-gray-200 rounded-full hover:bg-gray-300 transition-colors">
                    <RefreshCw size={20} />
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={!!error || !isAvailable || !selectedCarId || isSubmitting || checkingAvailability || (selectedCar?.colors && selectedCar.colors.length > 0 && !selectedColor)}
                className={`w-full font-bold py-4 rounded-lg transition-all shadow-md flex items-center justify-center gap-2 uppercase tracking-widest text-sm md:text-base ${error || !isAvailable || !selectedCarId || isSubmitting || (selectedCar?.colors && selectedCar.colors.length > 0 && !selectedColor)
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-magic-burgundy hover:bg-[#600018] text-white hover:shadow-lg'
                  }`}
              >
                {isSubmitting ? (
                  <><Loader2 className="animate-spin" size={20} /> Processing...</>
                ) : (
                  <><Lock size={16} /> {t.reservation.form.submit}</>
                )}
              </button>
            </form>

            {/* Reviews Section */}
            {reviews.length > 0 && (
              <div className="bg-white p-6 md:p-8 rounded-xl border border-gray-200 shadow-lg mt-8">
                <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2 mb-6">
                  <Star size={20} className="text-yellow-500 fill-yellow-500" />
                  Customer Reviews ({reviews.length})
                </h3>
                <div className="space-y-6">
                  {reviews.map((review) => (
                    <div key={review.id} className="border-b border-gray-100 pb-6 last:border-0 last:pb-0">
                      <div className="flex items-center justify-between mb-2">
                        <div className="font-bold text-gray-900">{review.user_name}</div>
                        <div className="flex text-yellow-500">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} size={14} className={i < review.rating ? "fill-current" : "text-gray-300"} />
                          ))}
                        </div>
                      </div>
                      <p className="text-gray-600 text-sm leading-relaxed">"{review.comment}"</p>
                      <div className="text-xs text-gray-400 mt-2">{new Date(review.created_at).toLocaleDateString()}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-1 order-1 lg:order-2">
            <div className="bg-white border border-gray-200 rounded-xl p-6 lg:sticky lg:top-28 shadow-lg">
              <h3 className="text-xl font-bold text-black mb-6 flex items-center gap-2">
                <Calculator size={20} className="text-magic-burgundy" /> Order Summary
              </h3>

              {/* Social Proof Widget */}
              <div className="bg-blue-50 border border-blue-100 p-3 rounded-lg mb-6 flex items-center gap-2 text-blue-800 text-xs animate-pulse">
                <Eye size={14} />
                <span className="font-bold">{viewers} people are viewing this page right now.</span>
              </div>

              {selectedCar ? (
                <>
                  <div className="mb-6 rounded-2xl overflow-hidden relative group shadow-inner border border-gray-100 bg-gradient-to-b from-gray-50 to-gray-200">
                    <div className="h-56 w-full flex items-center justify-center p-2 relative">
                      {/* Decorative Background Element */}
                      <div className="absolute inset-x-4 bottom-4 h-4 bg-black/5 blur-xl rounded-[100%]"></div>

                      <OptimizedImage
                        src={selectedImage || selectedCar.image}
                        alt={`${selectedCar.name} - Location voiture Tunis`}
                        className="w-full h-full object-contain z-10 transition-transform duration-700 group-hover:scale-110 drop-shadow-xl"
                      />
                    </div>

                    {/* Color Options Overlay - Centered at the bottom */}
                    {selectedCar.colors && selectedCar.colors.length > 0 && (
                      <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 flex flex-row gap-2 z-20 bg-white/90 backdrop-blur-md p-2 rounded-full shadow-lg border border-white/50">
                        {selectedCar.colors.map((color, idx) => (
                          <button
                            key={idx}
                            onClick={(e) => {
                              e.preventDefault();
                              setSelectedImage(color.image);
                            }}
                            className={`w-5 h-5 rounded-full border border-gray-200 transition-all hover:scale-125 focus:outline-none shadow-sm ${selectedImage === color.image ? 'ring-2 ring-offset-2 ring-magic-burgundy scale-110' : ''}`}
                            style={{ backgroundColor: color.hex }}
                            title={color.name}
                            aria-label={`Select ${color.name} color`}
                          />
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="mb-6 text-center">
                    <h4 className="text-2xl font-bold text-gray-900">{selectedCar.name}</h4>
                    <div className="inline-block bg-magic-burgundy/10 text-magic-burgundy text-xs font-bold px-3 py-1 rounded-full uppercase tracking-widest mt-2 border border-magic-burgundy/20">
                      {selectedCar.category}
                    </div>
                    {selectedColor && (
                      <div className="flex items-center justify-center gap-2 mt-3">
                        <div
                          className="w-4 h-4 rounded-full border-2 border-gray-300 shadow-inner"
                          style={{ backgroundColor: selectedColorHex || '#ccc' }}
                        />
                        <span className="text-sm font-semibold text-gray-700">{selectedColor}</span>
                      </div>
                    )}
                  </div>

                  <div className="space-y-4 text-sm">
                    <div className="flex justify-between text-gray-600">
                      <span>Price per day</span>
                      <span className="text-black font-bold">{selectedCar.price} TND</span>
                    </div>

                    {duration > 0 && (
                      <>
                        <div className="flex justify-between text-gray-600">
                          <span>Duration</span>
                          <span className="text-black font-bold">{duration} {duration === 1 ? 'Day' : 'Days'}</span>
                        </div>

                        <div className="flex justify-between text-gray-600 border-b border-gray-100 pb-4">
                          <span>Base Rate</span>
                          <span className="text-black">{selectedCar.price * duration} TND</span>
                        </div>

                        {seasonalSurcharge > 0 && (
                          <div className="flex justify-between text-orange-600">
                            <span>Season Surcharge ({(seasonalSurcharge * 100).toFixed(0)}%)</span>
                            <span className="font-bold">+{Math.round(selectedCar.price * duration * seasonalSurcharge)} TND</span>
                          </div>
                        )}

                        {discount > 0 && (
                          <div className="flex justify-between text-green-600 font-bold">
                            <span>Discount ({(discount * 100).toFixed(0)}%)</span>
                            <span>-{Math.round((selectedCar.price * duration + (selectedCar.price * duration * seasonalSurcharge)) * discount)} TND</span>
                          </div>
                        )}

                        {activePromo && (
                          <div className="flex justify-between text-magic-burgundy font-bold animate-pulse">
                            <span>Promo ({activePromo.code})</span>
                            <span>-{Math.round(totalPrice * (activePromo.discount_percent / 100))} TND</span>
                          </div>
                        )}

                        <div className="border-t border-gray-200 pt-3 mt-2">
                          <div className="flex justify-between items-center">
                            <span className="text-lg font-bold text-black">Total</span>
                            <span className="text-2xl font-bold text-magic-burgundy">
                              {activePromo
                                ? Math.round(totalPrice * (1 - activePromo.discount_percent / 100))
                                : totalPrice} TND
                            </span>
                          </div>
                        </div>

                        {/* Promo Code Input */}
                        <div className="mt-6 pt-4 border-t border-gray-100">
                          <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Have a Promo Code?</label>
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={promoCode}
                              onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                              placeholder="CODE"
                              className="flex-1 bg-gray-50 border border-gray-200 rounded px-3 py-2 text-sm font-bold uppercase focus:outline-none focus:border-magic-burgundy"
                            />
                            <button
                              onClick={async () => {
                                if (!promoCode) return;
                                setPromoLoading(true);
                                setPromoError(null);
                                const valid = await validatePromoCode(promoCode);
                                setPromoLoading(false);
                                if (valid) {
                                  setActivePromo(valid);
                                  setPromoCode('');
                                } else {
                                  setPromoError('Invalid code');
                                }
                              }}
                              disabled={promoLoading || !!activePromo}
                              className="bg-gray-900 text-white px-4 py-2 rounded text-sm font-bold"
                            >
                              {promoLoading ? <Loader2 size={14} className="animate-spin" /> : <Tag size={14} />}
                            </button>
                          </div>
                          {promoError && <p className="text-red-500 text-xs mt-1 font-bold">{promoError}</p>}
                          {activePromo && (
                            <div className="bg-green-50 text-green-700 text-xs font-bold p-2 mt-2 rounded flex justify-between items-center">
                              <span>Promo applied: {activePromo.discount_percent}% OFF</span>
                              <button onClick={() => setActivePromo(null)} className="text-green-900 hover:text-red-500"><AlertCircle size={12} /></button>
                            </div>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                </>
              ) : (
                <div className="text-center py-12 text-gray-400 flex flex-col items-center">
                  <Info size={40} className="mb-4 opacity-30" />
                  <p>Select a car and dates to view price summary.</p>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>

      {/* Mobile Sticky Price Bar (Only shows when price > 0 and using mobile) */}
      {
        totalPrice > 0 && (
          <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 z-40 lg:hidden shadow-[0_-5px_20px_rgba(0,0,0,0.1)] flex items-center justify-between pb-[calc(1rem+env(safe-area-inset-bottom))]">
            <div>
              <p className="text-xs text-gray-500 uppercase font-bold tracking-wider">Total Price</p>
              <p className="text-2xl font-bold text-magic-burgundy leading-none">{totalPrice} TND</p>
            </div>
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} // Scroll to form top to submit
              className="bg-black text-white font-bold py-3 px-6 rounded-lg uppercase tracking-wide text-sm shadow-md active:scale-95 transition-transform"
            >
              Confirmed & Pay
            </button>
          </div>
        )
      }
    </div >
  );
};

export default Reservation;
