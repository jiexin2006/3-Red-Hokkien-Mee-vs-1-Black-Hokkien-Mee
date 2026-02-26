import React from 'react';
import { useNavigate } from 'react-router';
import { useApp } from '../context/AppContext';
import { ShoppingCart, ArrowRight, Check, ChevronLeft } from 'lucide-react';
import { motion } from 'motion/react';

export const ShoppingList = () => {
  const navigate = useNavigate();
  const { 
    generatedGroceries, 
    checkedGroceryIds, 
    toggleGroceryCheck, 
    generateRecipes,
    budget,
    generateShoppingList
  } = useApp();

  const handleRefreshList = async () => {
    await generateShoppingList({ location: "Selangor", budget: budget });
  };

  const handleGenerateRecipes = () => {
    generateRecipes();
    navigate('/recipes');
  };

  const totalCost = generatedGroceries
    .filter(item => checkedGroceryIds.includes(item.id))
    .reduce((sum, item) => sum + item.price, 0);

  const isOverBudget = totalCost > budget;

  return (
    <div className="space-y-6">
      <div className="relative text-center">
        <button 
          onClick={() => navigate('/')}
          className="absolute left-0 top-0 p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
        >
          <ChevronLeft size={24} />
        </button>
        <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center mx-auto mb-4 text-green-600">
          <ShoppingCart size={32} />
        </div>
        <h1 className="text-2xl font-bold text-gray-900">Grocery List</h1>
        <p className="text-gray-500 text-sm">Your optimized shopping list based on budget.</p>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="max-h-[60vh] overflow-y-auto p-4 space-y-3">

          {/* Find this section inside your return statement */}
        {generatedGroceries.length === 0 ? (
        <div className="text-center py-10 space-y-4">
        <p className="text-gray-400">No items generated.</p>
        <button 
        onClick={handleRefreshList}
        className="px-6 py-2 bg-green-600 text-white rounded-xl font-semibold hover:bg-green-700 transition-colors"
        >
        Generate AI List
        </button>
        </div>
        ) : (

            generatedGroceries.map((item, index) => (
              <motion.div 
                key={item.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className={`flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer ${
                  checkedGroceryIds.includes(item.id) 
                    ? 'bg-green-50 border-green-200' 
                    : 'bg-white border-gray-100 hover:border-gray-200'
                }`}
                onClick={() => toggleGroceryCheck(item.id)}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-6 h-6 rounded-md border-2 flex items-center justify-center transition-colors ${
                    checkedGroceryIds.includes(item.id)
                      ? 'bg-green-500 border-green-500 text-white'
                      : 'border-gray-300'
                  }`}>
                    {checkedGroceryIds.includes(item.id) && <Check size={14} />}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800 text-sm">{item.unit} {item.name}</h3>
                    <span className="text-xs text-gray-400">{item.category}</span>
                  </div>
                </div>
                <div className="font-bold text-gray-700">
                  RM{item.price.toFixed(2)}
                </div>
              </motion.div>
            ))
          )}
        </div>

        <div className="bg-gray-50 p-6 border-t border-gray-100 space-y-4">
          <div className="flex justify-between items-end">
            <div>
              <p className="text-sm text-gray-500">Checked ({checkedGroceryIds.length} items)</p>
              <p className="text-sm text-gray-500">Total Budget: RM{budget}</p>
            </div>
            <div className="text-right">
              <p className="text-sm font-semibold text-gray-600 mb-1">Total Cost</p>
              <div className={`text-3xl font-bold ${isOverBudget ? 'text-red-500' : 'text-green-600'}`}>
                RM{totalCost.toFixed(2)}
              </div>
            </div>
          </div>
          
          <button
            onClick={handleGenerateRecipes}
            disabled={checkedGroceryIds.length === 0}
            className={`w-full font-bold py-4 rounded-xl shadow-lg flex items-center justify-center gap-2 transition-transform active:scale-[0.98] ${
              checkedGroceryIds.length === 0 
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed shadow-none' 
                : 'bg-green-600 hover:bg-green-700 text-white shadow-green-200'
            }`}
          >
            Saved & View Recipes
            <ArrowRight size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};
