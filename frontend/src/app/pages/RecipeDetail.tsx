import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router';
import { useApp, Recipe } from '../context/AppContext';
import { Clock, Flame, Users, ChevronLeft, Check, X, ChefHat } from 'lucide-react';
import { motion } from 'motion/react';

export const RecipeDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { generatedRecipes, cookedRecipes, markRecipeAsCooked } = useApp();
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [isCooked, setIsCooked] = useState(false);

  useEffect(() => {
    // Search in both lists
    const found = generatedRecipes.find(r => r.id === id) || cookedRecipes.find(r => r.id === id);
    if (found) {
      setRecipe(found);
      setIsCooked(cookedRecipes.some(r => r.id === id));
    }
  }, [id, generatedRecipes, cookedRecipes]);

  if (!recipe) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh]">
        <h2 className="text-xl font-bold text-gray-800">Recipe not found</h2>
        <button onClick={() => navigate(-1)} className="mt-4 text-green-600 font-medium">
          Go Back
        </button>
      </div>
    );
  }

  const handleCooked = () => {
    markRecipeAsCooked(recipe);
    // Navigate back to recipes list or history
    navigate('/history');
  };

  return (
    <div className="bg-white min-h-screen md:min-h-0 md:rounded-3xl shadow-sm border border-gray-100 overflow-hidden relative">
      <div className="relative h-64 w-full bg-green-50 flex flex-col items-center justify-center">
      <span className="text-8xl drop-shadow-sm mb-4">
        {recipe.emoji}
      </span>
      
      <button 
        onClick={() => navigate(-1)}
        className="absolute top-4 left-4 bg-white/80 p-2 rounded-full shadow-md text-gray-700 hover:bg-white transition-colors"
      >
        <ChevronLeft size={24} />
      </button>

      {isCooked && (
        <div className="absolute top-4 right-4 bg-green-500 text-white px-3 py-1 rounded-full text-sm font-bold flex items-center gap-1 shadow-lg">
          <Check size={16} /> Cooked
        </div>
      )}

      {/* Title overlay moved below emoji for better spacing */}
      <div className="text-center px-4">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          {recipe.title}
        </h1>
        <div className="flex justify-center gap-2">
           <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs font-bold uppercase">
             {recipe.mealType}
           </span>
           {recipe.day && (
             <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded text-xs font-bold uppercase">
               Day {recipe.day}
             </span>
           )}
        </div>
      </div>
    </div>

      <div className="p-6 pb-48">
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-2">
            <span className="bg-green-100 text-green-700 px-2 py-0.5 rounded text-xs font-bold uppercase tracking-wide">
              {recipe.mealType}
            </span>
            {recipe.day && (
              <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded text-xs font-bold uppercase tracking-wide">
                Day {recipe.day}
              </span>
            )}
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">{recipe.title}</h1>
          
          <div className="flex items-center gap-6 text-sm text-gray-500">
            <div className="flex items-center gap-1.5">
              <Clock size={16} className="text-gray-400" />
              {recipe.time}
            </div>
            <div className="flex items-center gap-1.5">
              <Flame size={16} className="text-gray-400" />
              {recipe.calories} kcal
            </div>
            <div className="flex items-center gap-1.5">
              <Users size={16} className="text-gray-400" />
              {recipe.servings} servings
            </div>
          </div>
        </div>

        <div className="space-y-8">
          <section>
            <h2 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
              <div className="w-1 h-6 bg-green-500 rounded-full"></div>
              Ingredients
            </h2>
            <ul className="space-y-2">
              {recipe.ingredients.map((ing, idx) => (
                <li key={idx} className="flex items-start gap-3 p-3 rounded-lg bg-gray-50">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-400 mt-2"></div>
                  <span className="text-gray-700">{ing}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
              <div className="w-1 h-6 bg-orange-500 rounded-full"></div>
              Instructions
            </h2>
            <div className="space-y-6">
              {recipe.steps.map((step, idx) => (
                <div key={idx} className="flex gap-4">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center font-bold text-sm">
                    {idx + 1}
                  </div>
                  <p className="text-gray-700 pt-1 leading-relaxed">{step}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* Floating Bottom Bar for "Cooked?" */}
      {!isCooked && (
        <div className="fixed bottom-0 left-0 right-0 z-50 md:absolute md:bottom-0 bg-white border-t border-gray-100 p-4 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
          <div className="max-w-md mx-auto flex flex-col gap-2">
            <p className="text-center text-sm font-medium text-gray-500 mb-2">Did you cook this recipe?</p>
            <div className="flex gap-3">
              <button 
                onClick={() => navigate(-1)}
                className="flex-1 py-3 rounded-xl border border-gray-200 text-gray-600 font-semibold hover:bg-gray-50 flex items-center justify-center gap-2"
              >
                <X size={20} />
                No, later
              </button>
              <button 
                onClick={handleCooked}
                className="flex-1 py-3 rounded-xl bg-green-600 text-white font-bold hover:bg-green-700 shadow-lg shadow-green-200 flex items-center justify-center gap-2"
              >
                <ChefHat size={20} />
                Yes, cooked!
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
