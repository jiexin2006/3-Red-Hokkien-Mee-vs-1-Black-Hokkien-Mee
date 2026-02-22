from google import genai
import json

# 1. DEFINE the missing variables (Fixes "UndefinedVariable" error)
# For testing, we create mock data
user_data = {"state": "Selangor"}
price_list = {"Ayam Bersih": 9.40, "Bawang Besar": 5.50} 
filtered_price_json = json.dumps(price_list) 

# 2. Vertex AI (Google Cloud) version
# Ensure project_id is correct
client = genai.Client(
    vertexai=True, 
    project="pocketchef-kitahack-2026", 
    location="us-central1" # Vertex AI locations are specific regions like us-central1
)

# 3. Send data to the model
response = client.models.generate_content(
    model='gemini-2.0-flash', # Or 'gemini-1.5-flash' depending on your access
    contents=f"Here is today's price data: {filtered_price_json}. Suggest a meal."
)

print(response.text)