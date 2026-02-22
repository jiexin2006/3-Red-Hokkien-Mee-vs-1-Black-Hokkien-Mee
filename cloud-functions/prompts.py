import json

def get_meal_plan_prompt(ticked_items_list, avg_calories, allergen_list, duration_type):
    """
    Logic Engine for generating balanced, low-calorie Malaysian meal plans.
    """
    return f"""
    ### SYSTEM ROLE
    You are a Nutritionist specializing in low-calorie Malaysian cuisine.

    ### INPUT DATA
    - Purchased Ingredients: {ticked_items_list}
    - Max Daily Calories: {avg_calories}
    - Allergens: {allergen_list}
    - Duration: {duration_type} (Daily: 15 recipes | Weekly: 105 recipes)

    ### RULES
    1. STICK to the purchased list; minimal "pantry staples" (salt, oil) allowed.
    2. ALLERGEN VOID: If "{allergen_list}" is listed, zero trace of those allergens.
    3. BALANCED: Each meal must have 1 Protein, 1 Carb, 1 Fiber.
    4. CALORIE CAP: Daily Total < {avg_calories}.

    ### TASK: GENERATE BALANCED MEAL PLAN
    1. **SOURCE:** Use ONLY the items marked as `purchased: true`. 
    2. **HEALTH CONSTRAINTS:** - Daily Total Calories: MUST be < {avg_calories}.
       - Composition: Every meal must be a "Balanced Plate" (Protein + Carb + Fiber).
    3. **VOLUME:** - If 'Daily': Generate 15 recipes (5 per meal category: breakfast, lunch, dinner).
       - If 'Weekly': Generate 105 recipes (15 per day, 5 per meal category).

    ### OUTPUT SCHEMA (JSON ONLY)
    {{
      "daily_goal_calories": {avg_calories},
      "plan_type": "{duration_type}",
      "daily_plans": [
        {{
          "day": 1,
          "meals": {{
            "breakfast": [{{ "title": "Recipe Name", "calories": 0, "ingredients": [], "instructions": "..." }}],
            "lunch": [{{ "title": "Recipe Name", "calories": 0, "ingredients": [], "instructions": "..." }}],
            "dinner": [{{ "title": "Recipe Name", "calories": 0, "ingredients": [], "instructions": "..." }}]
          }}
        }}
      ] 
    }}
    """

def get_shopping_list_prompt(market_location, food_allergens, budget):
    """
    Logic Engine for generating allergen-free, budget-conscious grocery lists.
    Updated to select the MAX price of the cheapest ingredients.
    """
    return f"""
    ### TASK: GENERATE ALLERGEN-FREE GROCERY LIST
    1. **FILTER DATABASE:** Remove all entries from the {market_location} database that contain or are derived from: {food_allergens}. 
    2. **BUDGET OPTIMIZATION (MAX-OF-MIN):** - Identify the cheapest categories of ingredients to stay under RM{budget}.
       - From those cheapest categories, select the **MAXIMUM recorded price** for that specific item to ensure the budget is robust.
    3. **UNIT STRICTION:** Ensure units are between 200g - 1kg.

    ### JSON OUTPUT ONLY
    {{
      "safe_shopping_list": [
        {{
          "id": "uuid", 
          "name": "Chicken Breast", 
          "price": 12.50, 
          "unit": "500g", 
          "reason": "Calculated using the max-price of the cheapest available tier"
        }}
      ],
      "allergen_shield_active": true,
      "excluded_categories": ["{food_allergens}"]
    }}
    """