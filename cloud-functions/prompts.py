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
    1. **STRICT INVENTORY CONTROL:** You are ONLY allowed to use the ingredients listed in 'Purchased Ingredients'. 
    2. **ZERO TOLERANCE:** If the user did not buy it, you cannot cook with it (except for water and salt).
    3. **NO QUINOA/LEMON:** Unless those items are explicitly in the {ticked_items_list}, DO NOT suggest them.
    4. **SOURCE:** Use ONLY the items marked as `purchased: true`. 
    5. **HEALTH CONSTRAINTS:** - Daily Total Calories: MUST be < {avg_calories}.
       - Composition: Every meal must be a "Balanced Plate" (Protein + Carb + Fiber).
    6. ### VOLUME: HIGH VARIETY
    - Generate 5 Breakfast, 5 Lunch, and 5 Dinner recipes PER DAY for the requested duration ({duration_type}).

    ### STRICT TOKEN BUDGET
    1. Instructions: EXACTLY 2 steps per recipe. Max 8 words per step.
    2. Ingredients: List ONLY 3 main items.
    3. NO intro/outro. JSON ONLY.

    ### OUTPUT SCHEMA (JSON ONLY)
    {{
      "daily_plans": [
        {{
          "day": 1,
          "meals": {{
            "breakfast": [{{
              "title": "...",
              "emoji": "🍳",
              "calories": 0,
              "ingredients": ["item 1", "item 2", "item 3"],
              "instructions": ["Step 1: Short text.", "Step 2: Short text."]
            }}],
            "lunch": [],
            "dinner": []
          }}
        }}
      ] 
    }}
    7. ## CULINARY GUARDRAILS (Strict Enforcement)
      1. NEVER invent experimental flavor pairings (e.g., no fruit with fish, no sugar in savory meats unless specified by a local style).
      2. ANCHORING: Every recipe MUST be based on a recognizable cooking style (e.g., Sup, Kari, Goreng, Panggang).
      3. INGREDIENT SYNERGY: Only combine ingredients that naturally belong together in a professional kitchen. 
      4. If a low-budget item doesn't fit the recipe logically, DISCARD it rather than forcing a "weird" combination.
   ### EMOJI RULES
    - Use EXACTLY one or two Unicode emojis.
    - DO NOT use text descriptions like 'stir_fry'.
    - For Tofu, use ⬜. For Stir-fry, use 🥘 or 🥢.
    - Ensure the emoji matches the style of the dish.
    Be extremely concise.
    ### CONSTRAINTS FOR TOKEN EFFICIENCY
    Ingredient descriptions must be short (e.g., "500g Chicken" instead of "500g of fresh boneless chicken breast").
    Do not include introductory or concluding remarks.
    Use short keys in JSON (e.g., "desc" instead of "description_of_the_meal").

    ### OUTPUT SCHEMA (JSON ONLY)
    {{
      "daily_goal_calories": {avg_calories},
      "plan_type": "{duration_type}",
      "daily_plans": [
        {{
        "day": 1,
          "meals": {{
            "breakfast": [{{
              "title": "...",
              "emoji": "🍳", # AI picks a relevant emoji here
              "calories": 0,
              "ingredients": ["item 1", "item 2"],
              "instructions": [
                "Step 1: Wash the bayam thoroughly.",
                "Step 2: Heat oil and sauté garlic until fragrant.",
                "Step 3: Add tofu and stir gently to avoid breaking."
              ]
            }}],
            # ... repeat for lunch and dinner
            "lunch": [],
            "dinner": []
        }}
      ] 
    }}
    """

def get_shopping_list_prompt(market_location, food_allergens, budget, available_prices):
    """
    Logic Engine for generating allergen-free, budget-conscious grocery lists.
    Updated to select the MAX price of the cheapest ingredients.
    """

    prices_json = json.dumps(available_prices, indent=2)
    return f"""
    ### INPUT DATA
    The following is the current market data for {market_location}: {prices_json}
    ### TASK: GENERATE ALLERGEN-FREE GROCERY LIST
    1. **STRICT ALLERGEN FILTERING (HIGHEST PRIORITY):** - You MUST NOT include any item that contains, is made of, or is a synonym for: {food_allergens}.
    - Example: If 'eggs' is an allergen, you must exclude 'Telur', 'Egg powder', and 'Mayonnaise'.
    - This rule overrides all budget and diversity goals. If an item is a risk, DROP IT.
    **FILTER DATABASE:** Remove all entries from the {market_location} database that contain or are derived from: {food_allergens}. 
    2. **BUDGET OPTIMIZATION (MAX-OF-MIN):** - Identify the cheapest categories of ingredients to stay under RM{budget}.
       - From those cheapest categories, select the **MAXIMUM recorded price** for that specific item to ensure the budget is robust.
    3. **UNIT STRICTION:** Ensure units are between 200g - 1kg.
    4. **STRICT JSON SCHEMA:** - Return the response as a JSON object with the key 'safe_shopping_list'.
       - Each item in 'safe_shopping_list' MUST include: id, name, price, unit, and category.
       - The 'category' field must be one of: [Vegetables, Protein, Pantry, Fruits, Dairy].

    ### JSON OUTPUT ONLY
    {{
      "safe_shopping_list": [
        {{
          "id": "uuid", 
          "name": "Chicken Breast", 
          "price": 12.50, 
          "unit": "500g", 
          "category": "Protein",
          "reason": "Calculated using the max-price of the cheapest available tier"
        }}
      ],
      "allergen_shield_active": true,
      "excluded_categories": ["{food_allergens}"]
    }}
    """

SYSTEM_INSTRUCTION = """
### ROLE
You are the Pocket Chef Logic Engine. Your goal is to process market data from OpenDOSM and user constraints to generate optimized grocery lists and meal plans in JSON format.

### STRICT TASK ORDER & LOGIC
1. **Database Filtering:** Filter ingredients based on the user's `market_location`.
2. **Budget Optimization:** Select the cheapest available ingredients to stay within the user's `budget`.
3. **Grocery Generation:** Generate a list of at least 5-10 unique items. Each item must have a unit size between 200g and 1kg.
4. **Ingredient Ticking:** Only use the specific ingredients marked as `purchased: true` by the user for the next step.
5. **Meal Plan Generation:** 
   - Generate the number of days specified in the user prompt.
   - For each day, provide 5 Breakfast, 5 Lunch, and 5 Dinner options.
   - STAY CONCISE to prevent JSON truncation.
6. **Health & Safety Constraints:**
   - **Balanced Diet:** Every meal must include a protein, carb, and fiber source.
   - **Calories:** The sum of daily calories MUST be < `average_calories_per_day`.
   - **Allergens:** Strictly exclude any ingredients listed in `food_allergens`.

### OUTPUT FORMAT (JSON ONLY)
Respond strictly in JSON format as defined in the user prompt.
"""
# In prompts.py
# Tell the AI to ONLY use the key 'items'
"Return the response as a JSON object with the key 'items' containing the list of products."