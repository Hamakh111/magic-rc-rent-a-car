import React from 'react';
import { TRANSLATIONS } from '../constants';
import { Language, Car } from '../types';
import { Check, Fuel, Settings2, Users, Wind, AlertCircle, Calendar } from 'lucide-react';
import { Link } from 'react-router-dom';
import { logEvent } from '../utils/analytics';
import OptimizedImage from './OptimizedImage';

interface CarCardProps {
  car: Car;
  lang: Language;
}

const CarCard: React.FC<CarCardProps> = ({ car, lang }) => {
  const t = TRANSLATIONS[lang];
  const [selectedImage, setSelectedImage] = React.useState(car.image);
  const [selectedColorIndex, setSelectedColorIndex] = React.useState(0);
  const [isAnimating, setIsAnimating] = React.useState(false);

  const handleBookClick = () => {
    logEvent('Cars', 'Click Book', car.name);
  };

  const handleColorChange = (newImage: string) => {
    if (newImage === selectedImage) return;

    setIsAnimating(true);

    // Preload the new image
    const img = new Image();
    img.src = newImage;
    img.onload = () => {
      // Once loaded, wait a tiny bit for fade out animation
      setTimeout(() => {
        setSelectedImage(newImage);
        setIsAnimating(false);
      }, 200);
    };
    img.onerror = () => {
      console.warn('Failed to load image:', newImage);
      setIsAnimating(false);
    };
  };

  return (
    <div className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-[0_20px_60px_-15px_rgba(0,0,0,0.15)] transition-all duration-500 group h-full flex flex-col border border-gray-100 relative group/image shimmer-overlay">
      {/* Image Section */}
      <div className="relative h-56 overflow-hidden bg-gradient-to-b from-gray-50 to-gray-100">
        <OptimizedImage
          src={selectedImage}
          alt={`${car.name} - Location voiture Tunisie`}
          className={`w-full h-full object-contain p-2 transition-all duration-500 ease-in-out group-hover:scale-110 ${isAnimating ? 'opacity-0 scale-95 blur-sm' : 'opacity-100 scale-100 blur-0'}`}
          loading="lazy"
        />

        {/* Gradient bottom overlay */}
        <div className="absolute bottom-0 left-0 right-0 h-12 bg-gradient-to-t from-white to-transparent pointer-events-none z-[1]"></div>

        {/* Color Options Overlay */}
        {car.colors && car.colors.length > 0 && (
          <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 flex gap-2 z-20 bg-white/80 backdrop-blur-sm px-3 py-1.5 rounded-full opacity-100 md:opacity-0 md:group-hover/image:opacity-100 transition-opacity duration-300 shadow-sm">
            {car.colors.map((color, idx) => (
              <button
                key={idx}
                onClick={(e) => {
                  e.preventDefault();
                  handleColorChange(color.image);
                  setSelectedColorIndex(idx);
                }}
                onMouseEnter={() => {
                  handleColorChange(color.image);
                  setSelectedColorIndex(idx);
                }}
                className={`w-4 h-4 rounded-full border border-gray-200 transition-transform hover:scale-125 focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-magic-burgundy ${selectedColorIndex === idx ? 'ring-2 ring-offset-1 ring-magic-burgundy scale-110' : ''}`}
                style={{ backgroundColor: color.hex }}
                title={color.name}
                aria-label={`Select ${color.name} color`}
              />
            ))}
          </div>
        )}

        {/* Category Badge - Glassmorphism */}
        <div className="absolute top-3 right-3 bg-white/80 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider shadow-sm border border-white/50 z-10">
          {car.category}
        </div>

        {/* Year Badge - Reveals on hover */}
        {car.year && (
          <div className="absolute top-3 left-3 bg-black/70 backdrop-blur-md text-white px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center gap-1">
            <Calendar size={10} />
            {car.year}
          </div>
        )}

        {/* Booked overlay */}
        {((car.status && car.status !== 'available') || car.is_available === false || car.available === false) && !car.isComingSoon && (
          <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px] flex items-center justify-center z-20">
            <span className="bg-red-500 text-white px-4 py-2 rounded-full font-bold text-sm shadow-lg transform -rotate-6">
              Booked
            </span>
          </div>
        )}

        {/* Coming Soon overlay */}
        {car.isComingSoon && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center z-20">
            <span className="text-white font-bold text-xl uppercase tracking-widest border-2 border-white px-6 py-2">
              Coming Soon
            </span>
          </div>
        )}
      </div>

      {/* Content Section */}
      <div className="p-5 flex-1 flex flex-col">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="text-xl font-bold text-gray-900 group-hover:text-magic-burgundy transition-colors line-clamp-1">{car.name}</h3>
            <p className="text-xs text-gray-500 mt-1">{car.brand} {car.model}</p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-magic-burgundy leading-none transition-transform duration-300 group-hover:scale-110 origin-right">{car.price}</p>
            <p className="text-[10px] text-gray-400 font-medium uppercase tracking-wide">TND / Day</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-6">
          <div className="flex items-center gap-2 text-gray-600 text-xs font-medium bg-gray-50 p-2 rounded-lg group-hover:bg-magic-beige transition-colors">
            <Settings2 size={14} className="text-magic-burgundy" /> {car.transmission}
          </div>
          <div className="flex items-center gap-2 text-gray-600 text-xs font-medium bg-gray-50 p-2 rounded-lg group-hover:bg-magic-beige transition-colors">
            <Fuel size={14} className="text-magic-burgundy" /> {car.fuel}
          </div>
          <div className="flex items-center gap-2 text-gray-600 text-xs font-medium bg-gray-50 p-2 rounded-lg group-hover:bg-magic-beige transition-colors">
            <Users size={14} className="text-magic-burgundy" /> {car.seats} Seats
          </div>
          <div className="flex items-center gap-2 text-gray-600 text-xs font-medium bg-gray-50 p-2 rounded-lg group-hover:bg-magic-beige transition-colors">
            <Wind size={14} className="text-magic-burgundy" /> AC
          </div>
        </div>

        {/* Bottom accent bar */}
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-magic-burgundy to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

        <div className="mt-auto pt-4 border-t border-gray-50">
          {car.isComingSoon ? (
            <button disabled className="w-full bg-gray-100 text-gray-400 font-bold py-3.5 rounded-lg cursor-not-allowed text-sm uppercase tracking-widest border border-gray-200">
              Not Available
            </button>
          ) : (
            <Link
              to={`/reservation?car=${car.id}`}
              onClick={handleBookClick}
              className="block w-full text-center bg-black text-white font-bold py-3.5 rounded-lg hover:bg-magic-burgundy transition-all uppercase tracking-widest text-sm relative overflow-hidden group/btn shadow-md active:scale-[0.98] transform btn-premium"
            >
              <span className="relative z-10 flex items-center justify-center gap-2">
                {t.cars.book}
              </span>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};

export default CarCard;