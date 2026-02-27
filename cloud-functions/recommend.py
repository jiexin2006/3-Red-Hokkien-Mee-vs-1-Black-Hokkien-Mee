import json
from google.cloud import secretmanager
import firebase_admin
from firebase_admin import credentials, firestore, initialize_app
import pandas as pd
from google import genai
from google.oauth2 import service_account
from prompts import get_meal_plan_prompt, get_shopping_list_prompt, SYSTEM_INSTRUCTION
import random
from google.cloud.firestore_v1.base_query import FieldFilter
import traceback

try:
    df = pd.read_csv("lookup_item.csv")
    print("CSV Loaded successfully!")
    print(df.head())
except Exception as e:
    print(f"CSV ERROR: {e}")

def get_secret_key(project_id, secret_name):
    client = secretmanager.SecretManagerServiceClient()
    name = f"projects/{project_id}/secrets/{secret_name}/versions/latest"
    response = client.access_secret_version(request={"name": name})
    return json.loads(response.payload.data.decode("UTF-8"))

project_id = "pocketchef-kitahack-2026"
key_dict = get_secret_key(project_id, "firebase-service-account")

# Initialize Firebase 
if not firebase_admin._apps:
    cred = credentials.Certificate(key_dict)
    firebase_admin.initialize_app(cred)

db = firestore.client()

# Create the credentials object with the correct scope
scoped_credentials = service_account.Credentials.from_service_account_info(
    key_dict, 
    scopes=['https://www.googleapis.com/auth/cloud-platform']
)

item_lookup = pd.read_csv("lookup_item.csv", dtype={'item_code': str})
def recommend_meal(request):
    if request.method == 'OPTIONS':
        headers = {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'POST',
            'Access-Control-Allow-Headers': 'Content-Type',
            'Access-Control-Max-Age': '3600'
        }
        return ('', 204, headers)

    headers = {'Access-Control-Allow-Origin': '*'}
    try:
        user_data = request.get_json(silent=True) or {}
        print(f"DEBUG: Received data: {user_data}")
        
        # 1. Determine which engine to use
        # Defaulting to shopping if not specified
        task = user_data.get("task", "shopping") 
        user_state = user_data.get("state", "Selangor")

        if task == "shopping":
            # --- PHASE 1: GENERATE SHOPPING LIST ---
            # Fetch data from Firestore for the AI to filters
            random_skip = random.randint(0, 20)
            docs = db.collection("market_prices") \
                 .where(filter=FieldFilter("state", "==", user_state))\
                 .order_by("item_name") \
                 .offset(random_skip) \
                 .limit(50).get()
            
            price_list = []
            for doc in docs:
                data = doc.to_dict()
                i_code = str(data.get('item_code'))
                
                # Find the category in the CSV
                match = item_lookup[item_lookup['item_code'] == i_code]
                
                if not match.empty:
                    group = match.iloc[0]['item_group'] # Or 'item_category'
                    
                    price_list.append({
                        "name": data.get('item_name'),
                        "price": data.get('price_max'),
                        "group": group
                    }) 
            
            grouped_items = {}
            for item in price_list:
                cat = item['group']
                if cat not in grouped_items:
                    grouped_items[cat] = []
                grouped_items[cat].append(item)

            # Pick a balanced sample (e.g., up to 15 items per category)
            diverse_price_list = []
            target_categories = ['BARANGAN SEGAR', 'BARANGAN KERING', 'BARANGAN BERBUNGKUS']
            
            for cat in target_categories:
                if cat in grouped_items:
                    # Take the first 15 items found in this category
                    diverse_price_list.extend(grouped_items[cat][:15])
            
            # If the list is still empty (e.g., state has weird data), fallback to the original
            if not diverse_price_list:
                diverse_price_list = price_list[:50]

            # Call the Shopping List prompt function
            prompt_text = get_shopping_list_prompt(
                market_location= user_state,
                food_allergens=user_data.get("allergens", []),
                budget=user_data.get("budget", 50.0),
                available_prices=diverse_price_list
            )
        else:
            # --- PHASE 2: GENERATE MEAL PLAN ---
            # Call the Meal Plan prompt function
            # 1. Extract the specific items checked by the user in React
            ticked_items = user_data.get("purchased_items", [])

            start_day = user_data.get("start_day", 1) 
            requested_duration = user_data.get("duration", "daily")
            
            # 2. Helpful debug print to your terminal to verify the "bag" isn't empty
            print(f"DEBUG: AI is cooking with: {ticked_items}") 

            # 3. Call the Meal Plan prompt function with the actual ingredient list
            prompt_text = get_meal_plan_prompt(
                ticked_items_list=ticked_items,
                avg_calories=user_data.get("calories", 2000),
                allergen_list=user_data.get("allergens", []),
                duration_type=requested_duration
            )
            # 2. ADD THE CRITICAL INSTRUCTION HERE
            # This forces Gemini to label the JSON keys correctly for your UI merge
            prompt_text += f"\nCRITICAL: Start numbering the days from Day {start_day}."
            
            # Optional: Add an ultra-concise rule to prevent the 34KB truncation crash
            prompt_text += "\nULTRA-CONCISE: Each instruction must be under 10 words."
        
        # 2. Setup the Client with the Master System Instruction
        client = genai.Client(
            vertexai=True, 
            project=project_id, 
            location='europe-west1',
            credentials=scoped_credentials
        )
        
        # 3. Call Gemini
        response = client.models.generate_content(    
            model='gemini-2.0-flash', # Or gemini-1.5-flash
            config={
                'system_instruction': SYSTEM_INSTRUCTION, # Includes your master rules
                'response_mime_type': 'application/json',  # Ensures strict JSON output
                'temperature': 0.7,
                'max_output_tokens': 8192
            },
            contents=prompt_text
        )
        
        return response.text, 200, headers
    
    except Exception as e:
        print("\n" + "="*50)
        print("!!! BACKEND CRASH DETECTED !!!")
        traceback.print_exc() # This prints the EXACT line that failed
        print("="*50 + "\n")
        return json.dumps({"error": str(e)}), 500, headers  

 