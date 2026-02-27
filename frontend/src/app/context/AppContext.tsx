import React, { createContext, useContext, useState, ReactNode } from 'react';
import { fetchOpenDosmPrices } from '../services/priceService';

export type PlanDuration = 'daily' | 'weekly';

export interface GroceryItem {
  id: string;
  name: string;
  price: number;
  unit: string;
  category: string;
  calories: number;
}

export interface Recipe {
  id: string;
  title: string;
  image: string;
  emoji: string;
  calories: number;
  time: string;
  servings: number;
  ingredients: string[];
  steps: string[];
  mealType: 'Breakfast' | 'Lunch' | 'Dinner';
  day?: number; // 1-7 for weekly plan
}

interface AppState {
  budget: number;
  location: string;
  planDuration: PlanDuration;
  calories: number;
  allergens: string;
  
  generatedGroceries: GroceryItem[];
  checkedGroceryIds: string[];
  
  plannedRecipes: Recipe[];
  cookedRecipes: Recipe[]; // History

  isLoading: boolean;
}

interface AppContextType extends AppState {
  setBudget: (amount: number) => void;
  setLocation: (loc: string) => void;
  setPlanDuration: (duration: PlanDuration) => void;
  setCalories: (cals: number) => void;
  setAllergens: (allergens: string) => void;
  
  generateGroceries: () => Promise<void>;
  toggleGroceryCheck: (id: string) => void;
  generateShoppingList: (userData: { location?: string; allergens?: string[]; budget?: number }) => Promise<any>;
  
  generatedRecipes: any[]; 
  setGeneratedRecipes: (recipes: any[]) => void; 
  generateRecipes: () => void;
  addToPlan: (recipe: Recipe, mealType?: 'Breakfast' | 'Lunch' | 'Dinner') => void;
  removeFromPlan: (id: string) => void;
  markRecipeAsCooked: (recipe: Recipe) => void;
  
  reset: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

// Mock Data
const MOCK_GROCERIES: GroceryItem[] = [
  { id: '1', name: 'Rice', price: 3.89, unit: '500g', category: 'Grains', calories: 130 },
  { id: '2', name: 'Chicken Breast', price: 11.66, unit: '300g', category: 'Meat', calories: 165 },
  { id: '3', name: 'Eggs', price: 3.11, unit: '4 pieces', category: 'Dairy', calories: 70 },
  { id: '4', name: 'Onions', price: 1.55, unit: '200g', category: 'Vegetables', calories: 40 },
  { id: '5', name: 'Tomatoes', price: 2.59, unit: '300g', category: 'Vegetables', calories: 18 },
  { id: '6', name: 'Carrots', price: 1.81, unit: '200g', category: 'Vegetables', calories: 41 },
  { id: '7', name: 'Potatoes', price: 2.50, unit: '400g', category: 'Vegetables', calories: 77 },
  { id: '8', name: 'Cooking Oil', price: 4.20, unit: '250ml', category: 'Pantry', calories: 120 },
  { id: '9', name: 'Garlic', price: 0.90, unit: '1 head', category: 'Vegetables', calories: 149 },
  { id: '10', name: 'Salt', price: 1.20, unit: '1 pack', category: 'Pantry', calories: 0 },
  { id: '11', name: 'Pepper', price: 2.50, unit: '1 pack', category: 'Pantry', calories: 0 },
  { id: '12', name: 'Milk', price: 5.50, unit: '1L', category: 'Dairy', calories: 42 },
  { id: '13', name: 'Bread', price: 3.50, unit: '1 loaf', category: 'Grains', calories: 265 },
  { id: '14', name: 'Butter', price: 6.00, unit: '250g', category: 'Dairy', calories: 717 },
  { id: '15', name: 'Pasta', price: 3.20, unit: '500g', category: 'Grains', calories: 131 },
  { id: '16', name: 'Cheese', price: 8.50, unit: '200g', category: 'Dairy', calories: 402 },
  { id: '17', name: 'Spinach', price: 3.00, unit: '1 bunch', category: 'Vegetables', calories: 23 },
  { id: '18', name: 'Apples', price: 6.50, unit: '5 pieces', category: 'Fruits', calories: 52 },
  { id: '19', name: 'Bananas', price: 4.50, unit: '1 bunch', category: 'Fruits', calories: 89 },
  { id: '20', name: 'Yogurt', price: 5.00, unit: '500g', category: 'Dairy', calories: 59 },
];

const MOCK_RECIPES_BASE = [
  { title: 'Chicken Stir Fry', image: 'https://images.unsplash.com/photo-1603133872878-684f57143b34?q=80&w=2070&auto=format&fit=crop', calories: 450, time: '20 min', servings: 2, ingredients: ['Chicken Breast', 'Rice', 'Vegetables'], steps: ['Cut chicken', 'Fry chicken', 'Add veggies', 'Serve with rice'] },
  { title: 'Omelette', image: 'https://images.unsplash.com/photo-1510693206972-df098062cb71?q=80&w=1998&auto=format&fit=crop', calories: 300, time: '10 min', servings: 1, ingredients: ['Eggs', 'Onions', 'Salt'], steps: ['Beat eggs', 'Chop onions', 'Fry in pan', 'Serve hot'] },
  { title: 'Tomato Soup', image: 'https://images.unsplash.com/photo-1547592166-23acbe3a624b?q=80&w=1998&auto=format&fit=crop', calories: 250, time: '30 min', servings: 2, ingredients: ['Tomatoes', 'Onions', 'Garlic'], steps: ['Roast tomatoes', 'Blend with onions', 'Simmer', 'Serve'] },
  { title: 'Fried Rice', image: 'https://images.unsplash.com/photo-1603133872878-684f57143b34?q=80&w=2070&auto=format&fit=crop', calories: 500, time: '15 min', servings: 2, ingredients: ['Rice', 'Eggs', 'Vegetables'], steps: ['Cook rice', 'Scramble eggs', 'Mix together', 'Season'] },
  { title: 'Grilled Chicken Salad', image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=2080&auto=format&fit=crop', calories: 350, time: '25 min', servings: 1, ingredients: ['Chicken Breast', 'Lettuce', 'Tomatoes'], steps: ['Grill chicken', 'Chop veggies', 'Toss together', 'Dress'] },
  { title: 'Pancakes', image: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?q=80&w=1980&auto=format&fit=crop', calories: 400, time: '20 min', servings: 2, ingredients: ['Flour', 'Milk', 'Eggs'], steps: ['Mix batter', 'Pour on pan', 'Flip', 'Serve with syrup'] },
  { title: 'Pasta Carbonara', image: 'https://images.unsplash.com/photo-1612874742237-6526221588e3?q=80&w=2071&auto=format&fit=crop', calories: 600, time: '25 min', servings: 2, ingredients: ['Pasta', 'Eggs', 'Cheese', 'Bacon'], steps: ['Boil pasta', 'Fry bacon', 'Mix eggs and cheese', 'Combine all'] },
  { title: 'Avocado Toast', image: 'https://images.unsplash.com/photo-1588137372308-15f75323ca8d?q=80&w=1974&auto=format&fit=crop', calories: 350, time: '10 min', servings: 1, ingredients: ['Bread', 'Avocado', 'Salt', 'Pepper'], steps: ['Toast bread', 'Mash avocado', 'Spread on toast', 'Season'] },
  { title: 'Vegetable Curry', image: 'https://images.unsplash.com/photo-1631292784640-2b24be784d5d?q=80&w=2080&auto=format&fit=crop', calories: 450, time: '40 min', servings: 2, ingredients: ['Potatoes', 'Carrots', 'Curry Paste', 'Coconut Milk'], steps: ['Chop veggies', 'Sauté spices', 'Simmer veggies in milk', 'Serve with rice'] },
  { title: 'Smoothie Bowl', image: 'https://images.unsplash.com/photo-1626078436899-7a32d1daca4c?q=80&w=1974&auto=format&fit=crop', calories: 300, time: '10 min', servings: 1, ingredients: ['Bananas', 'Berries', 'Yogurt', 'Granola'], steps: ['Blend fruits', 'Pour in bowl', 'Top with granola', 'Enjoy'] },
  { title: 'Quinoa Salad', image: 'https://images.unsplash.com/photo-1623428187969-5da2dcea5ebf?q=80&w=1964&auto=format&fit=crop', calories: 320, time: '15 min', servings: 1, ingredients: ['Quinoa', 'Cucumber', 'Tomatoes', 'Lemon'], steps: ['Cook quinoa', 'Chop veggies', 'Mix with lemon dressing', 'Chill'] },
  { title: 'Salmon with Asparagus', image: 'https://images.unsplash.com/photo-1467003909585-2f8a7270028d?q=80&w=1974&auto=format&fit=crop', calories: 450, time: '25 min', servings: 1, ingredients: ['Salmon Fillet', 'Asparagus', 'Lemon', 'Garlic'], steps: ['Season salmon', 'Roast with asparagus', 'Squeeze lemon', 'Serve'] },
  { title: 'Tofu Stir Fry', image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=2080&auto=format&fit=crop', calories: 380, time: '20 min', servings: 2, ingredients: ['Tofu', 'Broccoli', 'Soy Sauce', 'Ginger'], steps: ['Press tofu', 'Cube and fry', 'Add broccoli', 'Season'] },
  { title: 'Greek Yogurt Parfait', image: 'https://images.unsplash.com/photo-1488477181946-6428a029177b?q=80&w=1974&auto=format&fit=crop', calories: 280, time: '5 min', servings: 1, ingredients: ['Greek Yogurt', 'Honey', 'Walnuts', 'Blueberries'], steps: ['Layer yogurt', 'Add honey', 'Top with nuts/berries', 'Serve'] },
  { title: 'Lentil Soup', image: 'https://images.unsplash.com/photo-1547592180-85f173990554?q=80&w=1998&auto=format&fit=crop', calories: 300, time: '35 min', servings: 2, ingredients: ['Lentils', 'Carrots', 'Celery', 'Onion'], steps: ['Sauté veggies', 'Add lentils/broth', 'Simmer', 'Blend partly'] }
];

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [budget, setBudget] = useState(100);
  const [location, setLocation] = useState('Johor'); // Default to a real state name for OpenDOSM
  const [planDuration, setPlanDuration] = useState<PlanDuration>('daily');
  const [calories, setCalories] = useState(2000);
  const [allergens, setAllergens] = useState('None');
  
  const [generatedGroceries, setGeneratedGroceries] = useState<GroceryItem[]>([]);
  const [checkedGroceryIds, setCheckedGroceryIds] = useState<string[]>([]);
  const [generatedRecipes, setGeneratedRecipes] = useState<any[]>([]);
  const [plannedRecipes, setPlannedRecipes] = useState<Recipe[]>([]);
  const [cookedRecipes, setCookedRecipes] = useState<Recipe[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Inside your AppProvider in AppContext.jsx
  const generateShoppingList = async (userData: { location?: string; allergens?: string[]; budget?: number }) => {
    setIsLoading(true);
    try {
      const cleanAllergens = userData.allergens || (
      allergens === 'None' ? [] : allergens.split(',').map(s => s.trim())
      );
      const response = await fetch('http://localhost:5000/api/shopping-list', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          location: userData.location || location,
          allergens: cleanAllergens,
          budget: userData.budget || budget
        })
      });
      
      const data = await response.json();
      if (data.items) {
        setGeneratedGroceries(data.items);
      }
      return data;
    } catch (error) {
      console.error("Failed to fetch:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const generateGroceries = async () => {
    setIsLoading(true);
    // Fetch from OpenDOSM first
    let items: GroceryItem[] = [];
    
    try {
      const allergenArray = allergens === 'None' || !allergens 
      ? [] 
      : allergens.split(',').map(item => item.trim().toLowerCase());
      items = await fetchOpenDosmPrices(location, budget, allergenArray);
    } catch (e) {
      console.warn("Using fallback mock data due to error", e);
    }

    if (items.length === 0) {
      // Fallback to mock data if fetch fails or returns empty
      items = [...MOCK_GROCERIES];
    }

    // Filter by budget logic
    // We want the "cheapest price" list that fits budget
    // Sort by price ascending? Or just pick random essentials?
    // Let's sort by price ascending to maximize item count
    items.sort((a, b) => a.price - b.price);

    let currentTotal = 0;
    const affordableItems: GroceryItem[] = [];
    
    // Pick a mix of categories if possible, otherwise just fill up
    // Simple logic: Add items until budget is reached
    // But maybe shuffle first to get variety? No, user wants cheapest.
    // "generate a list of groceries at the cheapest price for the user to buy"
    // "make sure that the whole shopping list is within the budget"
    
    // If we have thousands of items from OpenDOSM, we need to be smart.
    // Let's just pick top 50 cheapest unique items that fit budget.
    
    const uniqueNames = new Set<string>();
    
    for (const item of items) {
      if (currentTotal + item.price <= budget) {
        if (!uniqueNames.has(item.name)) {
          affordableItems.push(item);
          uniqueNames.add(item.name);
          currentTotal += item.price;
        }
      }
      if (currentTotal >= budget) break;
    }
    
    setGeneratedGroceries(affordableItems);
    setCheckedGroceryIds(affordableItems.map(i => i.id));
    setIsLoading(false);
  };

  const toggleGroceryCheck = (id: string) => {
    setCheckedGroceryIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const mapAIResponseToRecipes = (data: any): Recipe[] => {
  const plans = data.daily_plans || data.meal_plan || data.plans;
  const processedRecipes: Recipe[] = [];

  if (plans && Array.isArray(plans)) {
    plans.forEach((dayPlan: any) => {
      if (dayPlan.meals) {
        Object.entries(dayPlan.meals).forEach(([mealType, recipes]: [string, any]) => {
          if (Array.isArray(recipes)) {
            recipes.forEach((recipeData: any) => {
              processedRecipes.push({
                id: `ai-${Math.random().toString(36).substr(2, 9)}`,
                title: recipeData.title,
                emoji: recipeData.emoji || "🍲",
                image: `https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80&sig=${Math.random()}`,
                calories: recipeData.calories || 0,
                time: "25 min",
                servings: 2,
                ingredients: recipeData.ingredients,
                steps: Array.isArray(recipeData.instructions)
                  ? recipeData.instructions
                  : [recipeData.instructions],
                mealType: (mealType.charAt(0).toUpperCase() + mealType.slice(1)) as any,
                day: dayPlan.day
              });
            });
          }
        });
      }
    });
  }
  return processedRecipes;
};

  const generateRecipes = async () => {
  setIsLoading(true);
  const BRIDGE_URL = 'https://pocketchef-ai-service-160562435798.europe-west1.run.app';

  const purchasedItems = generatedGroceries
    .filter(item => checkedGroceryIds.includes(item.id))
    .map(item => item.name);

  if (purchasedItems.length === 0) {
    alert("Please check ingredients on your shopping list first!");
    setIsLoading(false);
    return;
  }

  const basePayload = {
    task: 'meal_plan',
    state: location,
    purchased_items: purchasedItems,
    calories: calories,
    allergens: allergens === 'None' ? [] : allergens.split(',').map(s => s.trim()),
    instructions: "BE CONCISE. 3 steps max per recipe. 1 emoji max." 
  };

  try {
    // Split 7 days into 3 batches to avoid the 34KB payload wall
    const [res1, res2, res3] = await Promise.all([
      fetch(BRIDGE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...basePayload, duration: '2_days', start_day: 1 }) // Days 1-2
      }),
      fetch(BRIDGE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...basePayload, duration: '2_days', start_day: 3 }) // Days 3-4
      }),
      fetch(BRIDGE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...basePayload, duration: '3_days', start_day: 5 }) // Days 5-7
      })
    ]);

    if (!res1.ok || !res2.ok || !res3.ok) throw new Error("One part of the 105-recipe plan failed.");

    const [data1, data2, data3] = await Promise.all([res1.json(), res2.json(), res3.json()]);

    // Merge the 105 recipes into one state
    setGeneratedRecipes([
      ...mapAIResponseToRecipes(data1),
      ...mapAIResponseToRecipes(data2),
      ...mapAIResponseToRecipes(data3)
    ]);

  } catch (error) {
    console.error("High-volume generation failed:", error);
    alert("The AI is struggling with 105 recipes. Try again or reduce duration.");
  } finally {
    setIsLoading(false);
  }
};

  const addToPlan = (recipe: Recipe, mealType?: 'Breakfast' | 'Lunch' | 'Dinner') => {
    // Check if recipe is already in plan
    if (plannedRecipes.some(r => r.id === recipe.id)) return;
    
    const newRecipe = mealType ? { ...recipe, mealType } : recipe;
    setPlannedRecipes(prev => [...prev, newRecipe]);
  };

  const removeFromPlan = (id: string) => {
    setPlannedRecipes(prev => prev.filter(r => r.id !== id));
  };

  const markRecipeAsCooked = (recipe: Recipe) => {
    setCookedRecipes(prev => [...prev, recipe]);
    // Remove from generated recipes list so user has 14 left to choose from
    setGeneratedRecipes(prev => prev.filter(r => r.id !== recipe.id));
    // Also remove from plan if it was planned
    removeFromPlan(recipe.id);
  };

  const reset = () => {
    setGeneratedGroceries([]);
    setCheckedGroceryIds([]);
    setGeneratedRecipes([]);
    setPlannedRecipes([]);
    // Do not reset cookedRecipes (History)
  };

  return (
    <AppContext.Provider value={{
      budget, setBudget,
      location, setLocation,
      planDuration, setPlanDuration,
      calories, setCalories,
      allergens, setAllergens,
      generatedGroceries,
      checkedGroceryIds,
      generatedRecipes,
      setGeneratedRecipes,
      plannedRecipes,
      cookedRecipes,
      isLoading,
      generateGroceries,
      toggleGroceryCheck,
      generateRecipes,
      addToPlan,
      removeFromPlan,
      markRecipeAsCooked,
      reset,
      generateShoppingList 
    }}>
      {children}
    </AppContext.Provider>
  );
};