import React from 'react';
import { useNavigate } from 'react-router';
import { useApp } from '../context/AppContext';
import { History as HistoryIcon, Clock, Flame, ChefHat, ChevronLeft } from 'lucide-react';
import { motion } from 'motion/react';

export const History = () => {
  const navigate = useNavigate();
  const { cookedRecipes } = useApp();

  return (
    <div className="space-y-6">
      <div className="relative text-center mb-8">
        <button 
          onClick={() => navigate(-1)}
          className="absolute left-0 top-0 p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
        >
          <ChevronLeft size={24} />
        </button>
        <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-4 text-blue-600">
          <HistoryIcon size={32} />
        </div>
        <h1 className="text-2xl font-bold text-gray-900">Meal History</h1>
        <p className="text-gray-500 text-sm">Track your culinary journey.</p>
        
        <div className="grid grid-cols-3 gap-4 mt-6">
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
            <div className="text-2xl font-bold text-purple-600">{cookedRecipes.length}</div>
            <div className="text-xs text-gray-400 font-medium">Total Meals</div>
          </div>
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
            <div className="text-2xl font-bold text-orange-500">
              {cookedRecipes.reduce((sum, r) => sum + r.calories, 0)}
            </div>
            <div className="text-xs text-gray-400 font-medium">Total Calories</div>
          </div>
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
            <div className="text-2xl font-bold text-blue-500">
              {cookedRecipes.length > 0 
                ? Math.round(cookedRecipes.reduce((sum, r) => sum + r.calories, 0) / cookedRecipes.length) 
                : 0}
            </div>
            <div className="text-xs text-gray-400 font-medium">Avg Cals/Meal</div>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {cookedRecipes.length === 0 ? (
          <div className="text-center py-12 text-gray-400 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
            <ChefHat size={48} className="mx-auto mb-4 text-gray-300" />
            <p>No meals cooked yet.</p>
            <button 
              onClick={() => navigate('/recipes')} 
              className="mt-4 text-green-600 font-bold hover:underline"
            >
              Start Cooking!
            </button>
          </div>
        ) : (
          cookedRecipes.map((recipe, index) => (
            <motion.div 
              key={recipe.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex gap-4 cursor-pointer hover:border-green-200 transition-colors"
              onClick={() => navigate(`/recipe/${recipe.id}`)}
            >
              <div className="w-20 h-20 rounded-xl bg-green-50 flex items-center justify-center flex-shrink-0">
              <span className="text-3xl">
              {/* Safety check: Use the recipe emoji, fallback to a default if missing */}
              {recipe.emoji || "🍲"}
              </span>
              </div>
              <div className="flex-1">
                <div className="flex justify-between items-start mb-1">
                  <h3 className="font-bold text-gray-800 line-clamp-1">{recipe.title}</h3>
                  <span className="text-xs text-gray-400 whitespace-nowrap">
                    {/* Date cooked could be stored, but for now just show generic time */}
                    Just now
                  </span>
                </div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-semibold text-green-600 bg-green-50 px-2 py-0.5 rounded">
                    {recipe.mealType}
                  </span>
                </div>
                <div className="flex items-center gap-4 text-xs text-gray-500">
                  <div className="flex items-center gap-1">
                    <Flame size={12} className="text-orange-400" />
                    {recipe.calories} kcal
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock size={12} className="text-blue-400" />
                    {recipe.time}
                  </div>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
};
