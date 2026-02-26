import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router';
import { useApp, Recipe } from '../context/AppContext';
import { Clock, Flame, Users, Calendar, ChevronRight, Plus, Check, AlertTriangle, Trophy, Trash2, ChevronLeft, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import * as Popover from '@radix-ui/react-popover';

const RecipeCard = ({ recipe, isPlanned, onTogglePlan }: { recipe: Recipe; isPlanned: boolean; onTogglePlan: (type?: 'Breakfast' | 'Lunch' | 'Dinner') => void }) => {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ y: -5 }}
      className={`bg-white rounded-2xl shadow-sm border cursor-pointer group transition-colors ${
        isPlanned ? 'border-green-500 ring-1 ring-green-500' : 'border-gray-100'
      }`}
    >
      <div 
  className="relative aspect-video w-full overflow-hidden bg-green-50 flex items-center justify-center cursor-pointer" 
  onClick={() => navigate(`/recipe/${recipe.id}`)}
>
  {/* Big Emoji instead of a broken picture */}
  <span className="text-6xl drop-shadow-sm transform group-hover:scale-110 transition-transform duration-500">
    {recipe.emoji}
  </span>
  
  {/* Overlay badges (Time & Planned status) */}
  <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-lg text-xs font-bold text-gray-700 shadow-sm flex items-center gap-1">
    <Clock size={12} />
    {recipe.time}
  </div>
  
  {isPlanned && (
    <div className="absolute top-2 left-2 bg-green-500 text-white px-2 py-1 rounded-lg text-xs font-bold shadow-sm flex items-center gap-1">
      <Check size={12} />
      Planned
    </div>
  )}
</div>

      <div className="p-4">
        <div className="flex justify-between items-start mb-2">
          <div className="text-xs font-semibold text-green-600 uppercase tracking-wider">
            {recipe.mealType}
          </div>
          
          <Popover.Root open={isOpen} onOpenChange={setIsOpen}>
            <Popover.Trigger asChild>
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  if (isPlanned) {
                    onTogglePlan(); // Remove
                  }
                  // If not planned, open popover to choose meal type
                }}
                className={`p-1.5 rounded-full transition-colors ${
                  isPlanned 
                    ? 'bg-red-100 text-red-500 hover:bg-red-200' 
                    : 'bg-green-100 text-green-600 hover:bg-green-200'
                }`}
              >
                {isPlanned ? <Trash2 size={16} /> : <Plus size={16} />}
              </button>
            </Popover.Trigger>
            
            {!isPlanned && (
              <Popover.Portal>
                <Popover.Content className="bg-white p-2 rounded-xl shadow-xl border border-gray-100 z-[100] w-48 animate-in fade-in zoom-in-95 duration-200" sideOffset={5}>
                  <div className="text-xs font-semibold text-gray-500 mb-2 px-2">Save as...</div>
                  <div className="flex flex-col gap-1">
                    {(['Breakfast', 'Lunch', 'Dinner'] as const).map((type) => (
                      <button
                        key={type}
                        onClick={(e) => {
                          e.stopPropagation();
                          onTogglePlan(type);
                          setIsOpen(false);
                        }}
                        className="text-left px-3 py-2 text-sm text-gray-700 hover:bg-green-50 hover:text-green-700 rounded-lg transition-colors"
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                  <Popover.Arrow className="fill-white" />
                </Popover.Content>
            </Popover.Portal>
            )}
          </Popover.Root>
        </div>

        <h3 className="font-bold text-gray-900 mb-2 truncate" onClick={() => navigate(`/recipe/${recipe.id}`)}>{recipe.title}</h3>
        
        <div className="flex items-center justify-between text-xs text-gray-500">
          <div className="flex items-center gap-1">
            <Flame size={14} className="text-orange-500" />
            {recipe.calories} kcal
          </div>
          <div className="flex items-center gap-1">
            <Users size={14} className="text-blue-500" />
            {recipe.servings}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export const Recipes = () => {
  const navigate = useNavigate();
const { 
    generatedRecipes, 
    plannedRecipes, 
    cookedRecipes, 
    planDuration, 
    calories, 
    addToPlan, 
    removeFromPlan,
    generateRecipes, // Now available!
    isLoading        // Now available!
  } = useApp();
  const [selectedDay, setSelectedDay] = useState(1);
  const [selectedMeal, setSelectedMeal] = useState<'All' | 'Breakfast' | 'Lunch' | 'Dinner'>('All');

  const days = Array.from({ length: planDuration === 'weekly' ? 7 : 1 }, (_, i) => i + 1);

  // Filter generated recipes (Suggestions)
  const filteredSuggestions = useMemo(() => {
    return generatedRecipes.filter(r => {
      const matchDay = planDuration === 'weekly' ? r.day === selectedDay : true;
      const matchMeal = selectedMeal === 'All' ? true : r.mealType === selectedMeal;
      // Also filter out if already planned? No, let user see options.
      return matchDay && matchMeal;
    });
  }, [generatedRecipes, selectedDay, selectedMeal, planDuration]);

  // Calculate stats for the selected day
  const dayStats = useMemo(() => {
    const isCurrentDay = (r: Recipe) => planDuration === 'daily' || r.day === selectedDay;
    
    const plannedForDay = plannedRecipes.filter(isCurrentDay);
    const cookedForDay = cookedRecipes.filter(isCurrentDay);
    
    const plannedCalories = plannedForDay.reduce((acc, curr) => acc + curr.calories, 0);
    const cookedCalories = cookedForDay.reduce((acc, curr) => acc + curr.calories, 0);
    
    return { 
      plannedForDay, 
      totalCalories: plannedCalories + cookedCalories 
    };
  }, [plannedRecipes, cookedRecipes, selectedDay, planDuration]);

  const caloriePercentage = Math.min((dayStats.totalCalories / calories) * 100, 100);
  const isOverLimit = dayStats.totalCalories > calories;
  const isNearLimit = dayStats.totalCalories >= calories * 0.9 && !isOverLimit;
  const isUnderLimit = dayStats.totalCalories <= calories;

if (generatedRecipes.length === 0 && cookedRecipes.length === 0 && plannedRecipes.length === 0) {
    return (
      <div className="text-center py-20 px-6 relative">
        <button  
          onClick={() => navigate(-1)}
          className="absolute left-0 top-0 p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
        >
          <ChevronLeft size={24} />
        </button>
        
        <div className="mb-6 inline-flex p-6 bg-green-50 rounded-full text-green-600">
          <Loader2 size={48} className={isLoading ? "animate-spin" : ""} />
        </div>
        
        <h2 className="text-xl font-bold text-gray-900 mb-2">
          {isLoading ? "Chef is Thinking..." : "No Recipes Generated"}
        </h2>
        <p className="text-gray-500 mb-8">
          {isLoading 
            ? "Gemini is creating custom Malaysian recipes based on your shopping list." 
            : "Ready to cook? Click below to generate recipes from your checked items."}
        </p>

        <button
          onClick={() => generateRecipes()} 
          disabled={isLoading}
          className="w-full max-w-xs bg-green-600 hover:bg-green-700 text-white font-bold py-4 rounded-xl shadow-lg flex items-center justify-center gap-2 mx-auto disabled:opacity-50"
        >
          {isLoading ? <Loader2 className="animate-spin" /> : <Flame size={20} />}
          {isLoading ? "Generating..." : "Generate AI Recipes"}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-24">
      <div className="sticky top-0 z-40 bg-gray-50/95 backdrop-blur-md pb-4 pt-2 -mx-4 px-4 border-b border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-1">
            <button 
              onClick={() => navigate(-1)}
              className="p-1 -ml-1 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
            >
              <ChevronLeft size={24} />
            </button>
            <h1 className="text-2xl font-bold text-gray-900">Meal Plan</h1>
          </div>
          <div className="text-sm font-medium text-green-600 bg-green-50 px-3 py-1 rounded-full">
            Day {selectedDay} Summary
          </div>
        </div>

        {/* Calorie Tracker */}
        <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm space-y-3">
          <div className="flex justify-between items-end">
            <div>
              <div className="text-sm text-gray-500 font-medium">Daily Calories</div>
              <div className="text-2xl font-bold text-gray-900">
                {dayStats.totalCalories} <span className="text-sm text-gray-400 font-normal">/ {calories} kcal</span>
              </div>
            </div>
            {isOverLimit ? (
              <div className="flex items-center gap-1 text-red-500 font-bold text-sm bg-red-50 px-2 py-1 rounded-lg">
                <AlertTriangle size={16} />
                Over Limit!
              </div>
            ) : isNearLimit ? (
              <div className="flex items-center gap-1 text-orange-500 font-bold text-sm bg-orange-50 px-2 py-1 rounded-lg">
                <AlertTriangle size={16} />
                Almost there!
              </div>
            ) : dayStats.totalCalories > 0 ? (
              <div className="flex items-center gap-1 text-green-600 font-bold text-sm bg-green-50 px-2 py-1 rounded-lg">
                <Trophy size={16} />
                Good Job!
              </div>
            ) : null}
          </div>

          <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
            <div 
              className={`h-full rounded-full transition-all duration-500 ${
                isOverLimit ? 'bg-red-500' : isNearLimit ? 'bg-orange-500' : 'bg-green-500'
              }`}
              style={{ width: `${caloriePercentage}%` }}
            />
          </div>
          
          <p className="text-xs text-gray-500">
            {isOverLimit 
              ? "You've exceeded your daily calorie goal. Consider lighter meals."
              : isNearLimit
              ? "You're getting close to your daily limit."
              : dayStats.totalCalories > 0
              ? "You're eating within your calorie goals. Keep it up!"
              : "Start adding meals to your plan to track calories."
            }
          </p>
        </div>

        {/* Day Selector (Weekly Only) */}
        {planDuration === 'weekly' && (
          <div className="flex gap-2 overflow-x-auto pb-2 pt-4 scrollbar-hide">
            {days.map(day => (
              <button
                key={day}
                onClick={() => setSelectedDay(day)}
                className={`flex-shrink-0 px-4 py-2 rounded-xl text-sm font-bold transition-colors whitespace-nowrap ${
                  selectedDay === day 
                    ? 'bg-green-600 text-white shadow-md shadow-green-200' 
                    : 'bg-white text-gray-500 border border-gray-100 hover:border-gray-200'
                }`}
              >
                Day {day}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Tabs / Filter */}
      <div className="flex gap-2">
        {(['All', 'Breakfast', 'Lunch', 'Dinner'] as const).map(meal => (
          <button
            key={meal}
            onClick={() => setSelectedMeal(meal)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              selectedMeal === meal 
                ? 'bg-gray-900 text-white' 
                : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
            }`}
          >
            {meal}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
<AnimatePresence mode='popLayout'>
  {filteredSuggestions.map(recipe => {
    const isPlanned = plannedRecipes.some(r => r.id === recipe.id);
    return (
      <div key={recipe.id}> {/* 1. Add this wrapper div */}
        <RecipeCard 
          recipe={recipe} 
          isPlanned={isPlanned}
          onTogglePlan={(type) => {
            if (isPlanned) {
              removeFromPlan(recipe.id);
            } else if (type) {
              addToPlan(recipe, type);
            }
          }}
        />
      </div>
    );
  })}
</AnimatePresence>
      </div>
    </div>
  );
};

