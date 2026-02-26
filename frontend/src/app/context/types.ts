export interface Recipe {
  id: string;
  name: string;
  ingredients: string[];
  cookingMethod: 'Boiled' | 'Baked' | 'Steamed' | 'Roasted';
  calories: number;
  isBalanced: boolean;
}