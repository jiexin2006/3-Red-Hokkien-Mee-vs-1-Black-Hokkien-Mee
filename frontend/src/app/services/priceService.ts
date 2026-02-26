import { GroceryItem } from '../context/AppContext';

// This now points to your LOCAL Python bridge to bypass CORS blocks
// const BRIDGE_URL = 'http://localhost:5000/api/fetch-prices';
const BRIDGE_URL = 'https://pocketchef-ai-service-160562435798.europe-west1.run.app';

export const fetchOpenDosmPrices = async (
      state: string, 
      budget: number, 
      allergens: string[]
    ): Promise<GroceryItem[]> => {
  try {
    console.log(`Fetching optimized price data for ${state} from Backend...`);
    
    // 1. Call the new Python API with the state parameter
    // The backend now returns a small, filtered JSON instead of a huge file
    // const response = await fetch('http://localhost:5000/api/recommend', 

    const response = await fetch(BRIDGE_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      task: "shopping",
      state: state,
      budget: budget,    // Pass the actual state from React
      allergens: allergens // Pass the actual array from React
      }),
    });

    if (!response.ok) {
      throw new Error(`Backend error: ${response.statusText}`);
    }

    const data = await response.json();
    
    console.log("Full Backend Response:", data); // Check your console to see the real keys!

// Use the exact key the backend is sending
    const listToMap = data.safe_shopping_list || data.items || []; 

    return listToMap.map((item: any) => ({
      id: item.id || Math.random().toString(),
      name: item.name,
      price: item.price,
      unit: item.unit,
      category: item.category || 'General'
    }));
  } catch (error) {
    console.error("Error calling AI backend:", error);
    return [];
  }
};

const estimateCalories = (name: string, category: string): number => {
  const n = name.toLowerCase();
  const c = category.toLowerCase();
  
  if (c.includes('vegetable') || n.includes('sawi') || n.includes('bayam')) return 20 + Math.floor(Math.random() * 30);
  if (c.includes('fish') || n.includes('ikan')) return 100 + Math.floor(Math.random() * 100);
  if (c.includes('meat') || n.includes('ayam') || n.includes('daging')) return 150 + Math.floor(Math.random() * 150);
  if (c.includes('fruit') || n.includes('pisang') || n.includes('epal')) return 50 + Math.floor(Math.random() * 50);
  if (n.includes('telur')) return 70;
  if (n.includes('beras') || n.includes('nasi')) return 130;
  if (n.includes('minyak')) return 120;
  
  return 100;
};