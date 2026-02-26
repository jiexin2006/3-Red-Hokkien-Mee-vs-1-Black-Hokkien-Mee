import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { useApp } from '../context/AppContext';
import { MapPin, Wallet, Calendar, Flame, AlertTriangle, ShoppingCart, Loader2 } from 'lucide-react';

export const Dashboard = () => {
  const navigate = useNavigate();
  const { 
    budget, setBudget, 
    location, setLocation, 
    planDuration, setPlanDuration, 
    calories, setCalories, 
    allergens, setAllergens,
    generateGroceries,
    isLoading
  } = useApp();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await generateGroceries();
    navigate('/shopping-list');
  };

  return (
    <div className="space-y-6 max-w-md mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center justify-center gap-2">
          <span className="text-4xl">👩‍🍳</span> Pocket Chef
        </h1>
        <p className="text-gray-500 mt-2">Real-time prices from OpenDOSM for smart budgeting.</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 space-y-6">
        
        {/* Location - Updated with OpenDOSM friendly names */}
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
            <MapPin size={18} className="text-pink-500" />
            Market Location
          </label>
          <div className="relative">
            <select 
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full pl-4 pr-10 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 appearance-none text-gray-700"
            >
              <option value="Johor">Johor</option>
              <option value="Kedah">Kedah</option>
              <option value="Kelantan">Kelantan</option>
              <option value="Melaka">Melaka</option>
              <option value="Negeri Sembilan">Negeri Sembilan</option>
              <option value="Pahang">Pahang</option>
              <option value="Perak">Perak</option>
              <option value="Perlis">Perlis</option>
              <option value="Pulau Pinang">Pulau Pinang</option>
              <option value="Sabah">Sabah</option>
              <option value="Sarawak">Sarawak</option>
              <option value="Selangor">Selangor</option>
              <option value="Terengganu">Terengganu</option>
              <option value="W.P. Kuala Lumpur">W.P. Kuala Lumpur</option>
              <option value="W.P. Labuan">W.P. Labuan</option>
              <option value="W.P. Putrajaya">W.P. Putrajaya</option>
            </select>
            <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
            </div>
          </div>
          
          {/* Direct Pipeline Indicator */}
          <div className="flex items-center gap-2 text-xs bg-blue-50 border border-blue-100 p-2 rounded-lg">
             <div className="relative w-2 h-2">
                <div className="absolute w-2 h-2 bg-blue-500 rounded-full animate-ping opacity-75"></div>
                <div className="relative w-2 h-2 bg-blue-500 rounded-full"></div>
             </div>
             <span className="text-blue-700 font-medium">Direct Pipeline: OpenDOSM PriceCatcher</span>
          </div>
        </div>

        {/* Budget */}
    <div className="space-y-2">
    <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
    <Wallet size={18} className="text-blue-500" />
    Budget (RM)
  </label>
  <input
    type="number"
    // Use an empty string if budget is 0 to keep the input clean
    value={budget === 0 ? '' : budget} 
    onChange={(e) => {
      const val = e.target.value;
      // Convert to number; if empty, set to 0
      setBudget(val === '' ? 0 : parseInt(val, 10));
    }}
    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 text-gray-700 font-medium"
    placeholder="100"
    min="0"
  />
</div>

        {/* Plan Duration */}
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
            <Calendar size={18} className="text-orange-500" />
            Plan Duration
          </label>
          <div className="grid grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => setPlanDuration('daily')}
              className={`p-4 rounded-xl border-2 flex flex-col items-center gap-2 transition-all ${
                planDuration === 'daily' 
                  ? 'border-green-500 bg-green-50 text-green-700' 
                  : 'border-gray-100 bg-white text-gray-500 hover:border-gray-200'
              }`}
            >
              <div className="text-2xl">☀️</div>
              <span className="font-bold">Daily</span>
              <span className="text-xs opacity-75">15 Options</span>
            </button>
            <button
              type="button"
              onClick={() => setPlanDuration('weekly')}
              className={`p-4 rounded-xl border-2 flex flex-col items-center gap-2 transition-all ${
                planDuration === 'weekly' 
                  ? 'border-green-500 bg-green-50 text-green-700' 
                  : 'border-gray-100 bg-white text-gray-500 hover:border-gray-200'
              }`}
            >
              <div className="text-2xl">📅</div>
              <span className="font-bold">Weekly</span>
              <span className="text-xs opacity-75">105 Options</span>
            </button>
          </div>
        </div>

       {/* Calories */}
      <div className="space-y-2">
      <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
        <Flame size={18} className="text-red-500" />
        Average Calories Per Day (kcal)
      </label>
      <input
        type="number"
        // 1. Show empty string if 0 so placeholder '2000' shows up cleanly
        value={calories === 0 ? '' : calories} 
        onChange={(e) => {
        const val = e.target.value;
      // 2. Parse as integer to strip leading zeros; default to 0 if empty
      setCalories(val === '' ? 0 : parseInt(val, 10));
    }}
    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 text-gray-700"
    placeholder="2000"
  />
</div>

        {/* Allergens */}
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
            <AlertTriangle size={18} className="text-yellow-500" />
            Food Allergens
          </label>
          <input
            type="text"
            value={allergens}
            onChange={(e) => setAllergens(e.target.value)}
            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 text-gray-700"
            placeholder="None"
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-green-200 flex items-center justify-center gap-2 transition-transform active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <>
              <Loader2 size={20} className="animate-spin" />
              Fetching Live Prices...
            </>
          ) : (
            <>
              <ShoppingCart size={20} />
              Generate Shopping List
            </>
          )}
        </button>
      </form>
    </div>
  );
};
