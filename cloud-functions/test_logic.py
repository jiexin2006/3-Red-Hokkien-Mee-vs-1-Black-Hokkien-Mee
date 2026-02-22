# backend/test_logic.py
from prompts import get_shopping_list_prompt, get_meal_plan_prompt

# 1. Mock Data (Simulating what would come from your Frontend/Firestore)
mock_location = "Selangor"
mock_allergens = ["Peanuts"]
mock_budget = 50.0
mock_ticked_items = ["Chicken", "Sawi", "Rice"]

print("--- TESTING SHOPPING LIST PROMPT ---")
shopping_prompt = get_shopping_list_prompt(mock_location, mock_allergens, mock_budget)
print(shopping_prompt)

print("\n--- TESTING MEAL PLAN PROMPT ---")
meal_prompt = get_meal_plan_prompt(mock_ticked_items, 1800, mock_allergens, "Daily")
print(meal_prompt)