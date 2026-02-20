import React, { useState, useEffect } from 'react';
import { TRANSLATIONS } from '../constants';
import { Language, Car } from '../types';
import CarCard from '../components/CarCard';
import SEO from '../components/SEO';
import { getCars } from '../services/api';
import { Loader2, Filter } from 'lucide-react';

interface CarsProps {
  lang: Language;
}

const Cars: React.FC<CarsProps> = ({ lang }) => {
  const t = TRANSLATIONS[lang];
  const [cars, setCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState(true);

  // Filter States
  const [category, setCategory] = useState<string>('All');
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 1000]);
  const [selectedFuels, setSelectedFuels] = useState<string[]>([]);
  const [selectedTransmissions, setSelectedTransmissions] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<'price_asc' | 'price_desc' | 'recommended'>('recommended');

  // Derived Data for Filters
  const [maxPrice, setMaxPrice] = useState(1000);
  const [availableBrands, setAvailableBrands] = useState<string[]>([]);
  const [availableFuels, setAvailableFuels] = useState<string[]>([]);
  const [availableTransmissions, setAvailableTransmissions] = useState<string[]>([]);

  // Mobile filter dropdown state
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      const data = await getCars();
      setCars(data);

      // Calculate derived data for filters
      if (data.length > 0) {
        const prices = data.map(c => c.price);
        const max = Math.ceil(Math.max(...prices) / 10) * 10;
        setMaxPrice(max);
        setPriceRange([0, max]);

        const brands = Array.from(new Set(data.map(c => c.brand).filter(Boolean))).sort();
        setAvailableBrands(brands);

        const fuels = Array.from(new Set(data.map(c => c.fuel).filter(Boolean))).sort();
        setAvailableFuels(fuels);

        const transm = Array.from(new Set(data.map(c => c.transmission).filter(Boolean))).sort();
        setAvailableTransmissions(transm);
      }

      setLoading(false);
    };
    fetch();
  }, []);

  // Filter Logic
  const filteredCars = cars.filter(car => {
    // 1. Category
    if (category !== 'All' && car.category !== category) return false;

    // 2. Brand
    if (selectedBrands.length > 0 && !selectedBrands.includes(car.brand)) return false;

    // 3. Price
    if (car.price < priceRange[0] || car.price > priceRange[1]) return false;

    // 4. Fuel
    if (selectedFuels.length > 0 && !selectedFuels.includes(car.fuel)) return false;

    // 5. Transmission
    if (selectedTransmissions.length > 0 && !selectedTransmissions.includes(car.transmission)) return false;

    return true;
  }).sort((a, b) => {
    if (sortBy === 'price_asc') return a.price - b.price;
    if (sortBy === 'price_desc') return b.price - a.price;
    return 0; // 'recommended' keeps default order
  });

  const resetFilters = () => {
    setCategory('All');
    setSelectedBrands([]);
    setPriceRange([0, maxPrice]);
    setSelectedFuels([]);
    setSelectedTransmissions([]);
    setSortBy('recommended');
  };

  const toggleSelection = (item: string, list: string[], setList: (l: string[]) => void) => {
    if (list.includes(item)) {
      setList(list.filter(i => i !== item));
    } else {
      setList([...list, item]);
    }
  };

  const categories = ['All', 'Economy', 'Comfort', 'SUV', 'Luxury'];

  return (
    <div className="min-h-screen bg-magic-beige pt-24 pb-24 md:pt-28 md:pb-20">
      <SEO
        title={t.seo.carsTitle}
        description={t.seo.carsDesc}
        keywords={t.seo.carsKeywords}
        lang={lang}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10 md:mb-12">
          <h1 className="text-3xl md:text-4xl font-heading font-bold text-black mb-4">{t.cars.title}</h1>
          <div className="w-24 h-1 bg-magic-burgundy mx-auto rounded-full"></div>
        </div>

        <div className="flex flex-col lg:flex-row gap-8 items-start">

          {/* Sidebar Filters (Desktop) */}
          <div className="hidden lg:block w-72 flex-shrink-0 sticky top-28 bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-bold text-lg">Filters</h3>
              <button onClick={resetFilters} className="text-xs text-magic-burgundy font-medium hover:underline">Reset All</button>
            </div>

            {/* Price Range */}
            <div className="mb-8">
              <h4 className="font-semibold text-sm mb-4">Price Range</h4>
              <div className="px-2">
                <input
                  type="range"
                  min={0}
                  max={maxPrice}
                  value={priceRange[1]}
                  onChange={e => setPriceRange([0, Number(e.target.value)])}
                  className="w-full accent-magic-burgundy h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-2 font-medium">
                  <span>0 TND</span>
                  <span>{priceRange[1]} TND</span>
                </div>
              </div>
            </div>

            {/* Brands */}
            <div className="mb-8">
              <h4 className="font-semibold text-sm mb-3">Brands</h4>
              <div className="space-y-2 max-h-48 overflow-y-auto custom-scrollbar pr-2">
                {availableBrands.map(brand => (
                  <label key={brand} className="flex items-center gap-3 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={selectedBrands.includes(brand)}
                      onChange={() => toggleSelection(brand, selectedBrands, setSelectedBrands)}
                      className="w-4 h-4 rounded border-gray-300 text-magic-burgundy focus:ring-magic-burgundy"
                    />
                    <span className="text-sm text-gray-600 group-hover:text-black transition-colors">{brand}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Transmission */}
            <div className="mb-8">
              <h4 className="font-semibold text-sm mb-3">Transmission</h4>
              <div className="space-y-2">
                {availableTransmissions.map(type => (
                  <label key={type} className="flex items-center gap-3 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={selectedTransmissions.includes(type)}
                      onChange={() => toggleSelection(type, selectedTransmissions, setSelectedTransmissions)}
                      className="w-4 h-4 rounded border-gray-300 text-magic-burgundy focus:ring-magic-burgundy"
                    />
                    <span className="text-sm text-gray-600 group-hover:text-black transition-colors">{type}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Fuel Type */}
            <div>
              <h4 className="font-semibold text-sm mb-3">Fuel Type</h4>
              <div className="space-y-2">
                {availableFuels.map(fuel => (
                  <label key={fuel} className="flex items-center gap-3 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={selectedFuels.includes(fuel)}
                      onChange={() => toggleSelection(fuel, selectedFuels, setSelectedFuels)}
                      className="w-4 h-4 rounded border-gray-300 text-magic-burgundy focus:ring-magic-burgundy"
                    />
                    <span className="text-sm text-gray-600 group-hover:text-black transition-colors">{fuel}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          <div className="flex-1 w-full">
            {/* Mobile Filter & Sort Bar */}
            <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4 sticky top-[72px] z-30 bg-magic-beige/95 backdrop-blur py-2 lg:static lg:bg-transparent lg:p-0 w-full">

              {/* Category Tabs (Scrollable) */}
              <div className="w-full sm:w-auto overflow-x-auto pb-2 sm:pb-0 no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0">
                <div className="flex gap-2">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setCategory(cat)}
                      className={`flex-shrink-0 px-5 py-2 rounded-full border text-sm font-medium transition-all whitespace-nowrap ${category === cat
                          ? 'bg-magic-burgundy border-magic-burgundy text-white shadow-md'
                          : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'
                        }`}
                    >
                      {cat === 'All' ? t.cars.filterAll : cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sort & Mobile Filter Toggle */}
              <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
                <div className="relative">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as any)}
                    className="appearance-none bg-white border border-gray-200 text-gray-700 py-2 pl-4 pr-10 rounded-lg text-sm font-medium focus:outline-none focus:border-magic-burgundy cursor-pointer"
                  >
                    <option value="recommended">Recommended</option>
                    <option value="price_asc">Price: Low to High</option>
                    <option value="price_desc">Price: High to Low</option>
                  </select>
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                    <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                  </div>
                </div>

                <button
                  onClick={() => setIsFilterOpen(true)}
                  className="lg:hidden flex items-center gap-2 bg-white border border-gray-200 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium shadow-sm hover:bg-gray-50"
                >
                  <Filter size={16} /> Filters
                </button>
              </div>
            </div>

            {/* Loading State */}
            {loading && (
              <div className="flex justify-center py-20">
                <Loader2 className="animate-spin text-magic-burgundy w-10 h-10" />
              </div>
            )}

            {/* Grid */}
            {!loading && (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredCars.map(car => (
                  <CarCard key={car.id} car={car} lang={lang} />
                ))}
              </div>
            )}

            {!loading && filteredCars.length === 0 && (
              <div className="text-center py-16 text-gray-500 bg-white rounded-xl shadow-sm border border-gray-100 p-8">
                <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Filter size={24} className="text-gray-400" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">No cars found</h3>
                <p className="text-gray-500 mb-6">Try adjusting your filters to see more results.</p>
                <button onClick={resetFilters} className="bg-magic-burgundy text-white px-6 py-2.5 rounded-lg font-medium text-sm hover:bg-[#600018] transition-colors shadow-sm">
                  Clear Filters
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Filter Modal/Drawer */}
        {isFilterOpen && (
          <div className="fixed inset-0 z-50 flex items-end lg:hidden">
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setIsFilterOpen(false)} />
            <div className="relative bg-white w-full rounded-t-2xl max-h-[85vh] overflow-y-auto flex flex-col shadow-2xl animate-slide-up">
              <div className="sticky top-0 bg-white z-10 px-6 py-4 border-b border-gray-100 flex justify-between items-center">
                <h3 className="font-bold text-lg">Filters</h3>
                <button onClick={() => setIsFilterOpen(false)} className="p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition-colors">
                  <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                </button>
              </div>

              <div className="p-6 space-y-8">
                {/* Mobile Filter Content - Same as Sidebar */}
                <div>
                  <h4 className="font-semibold text-sm mb-4">Price Range (0 - {priceRange[1]} TND)</h4>
                  <input
                    type="range"
                    min={0}
                    max={maxPrice}
                    value={priceRange[1]}
                    onChange={e => setPriceRange([0, Number(e.target.value)])}
                    className="w-full accent-magic-burgundy h-2 bg-gray-200 rounded-lg appearance-none"
                  />
                </div>

                <div>
                  <h4 className="font-semibold text-sm mb-3">Brands</h4>
                  <div className="flex flex-wrap gap-2">
                    {availableBrands.map(brand => (
                      <button
                        key={brand}
                        onClick={() => toggleSelection(brand, selectedBrands, setSelectedBrands)}
                        className={`px-3 py-1.5 rounded-lg text-sm border font-medium ${selectedBrands.includes(brand) ? 'bg-magic-burgundy border-magic-burgundy text-white' : 'bg-white border-gray-200 text-gray-600'
                          }`}
                      >
                        {brand}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-sm mb-3">Transmission</h4>
                  <div className="flex flex-wrap gap-2">
                    {availableTransmissions.map(item => (
                      <button
                        key={item}
                        onClick={() => toggleSelection(item, selectedTransmissions, setSelectedTransmissions)}
                        className={`px-3 py-1.5 rounded-lg text-sm border font-medium ${selectedTransmissions.includes(item) ? 'bg-magic-burgundy border-magic-burgundy text-white' : 'bg-white border-gray-200 text-gray-600'
                          }`}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-sm mb-3">Fuel Type</h4>
                  <div className="flex flex-wrap gap-2">
                    {availableFuels.map(item => (
                      <button
                        key={item}
                        onClick={() => toggleSelection(item, selectedFuels, setSelectedFuels)}
                        className={`px-3 py-1.5 rounded-lg text-sm border font-medium ${selectedFuels.includes(item) ? 'bg-magic-burgundy border-magic-burgundy text-white' : 'bg-white border-gray-200 text-gray-600'
                          }`}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="sticky bottom-0 p-4 border-t border-gray-100 bg-white">
                <div className="flex gap-4">
                  <button onClick={resetFilters} className="flex-1 py-3 text-sm font-bold text-gray-600 bg-gray-100 rounded-lg">
                    Reset
                  </button>
                  <button onClick={() => setIsFilterOpen(false)} className="flex-1 py-3 text-sm font-bold text-white bg-magic-burgundy rounded-lg shadow-md">
                    Apply Filters
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cars;
