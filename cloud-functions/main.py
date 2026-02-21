import json
from google.cloud import secretmanager
import firebase_admin
from firebase_admin import credentials, firestore, initialize_app
import pandas as pd
import requests
import functions_framework
from datetime import datetime, date, time

def get_secret_key(project_id, secret_name):
    client = secretmanager.SecretManagerServiceClient()
    name = f"projects/{project_id}/secrets/{secret_name}/versions/latest"
    response = client.access_secret_version(request={"name": name})
    return json.loads(response.payload.data.decode("UTF-8"))

# 1. Fetch from the Vault
project_id = "pocketchef-kitahack-2026"
key_dict = get_secret_key(project_id, "firebase-service-account")

# 2. Initialize Firebase
cred = credentials.Certificate(key_dict)
firebase_admin.initialize_app(cred)
db = firestore.client()

def start_sync(request):
    print("Connected to Firebase without local keys")

    try:

        # 1. LOAD DATA
        year = date.today().year
        month = str(date.today().month).zfill(2)
        DATA_URL = f"https://storage.data.gov.my/pricecatcher/pricecatcher_{year}-{month}.parquet"
        
        print("Fetching latest prices from OpenDOSM...")
        df = pd.read_parquet(DATA_URL)
        df['date'] = pd.to_datetime(df['date'])
        df['month_year'] = df['date'].dt.to_period('M').astype(str)
        
        # 2. CACHE CURRENT DATABASE (The Speed Trick)
        # Fetch only the necessary fields to save memory
        existing_prices = {}
        # Fetching all documents at once
        docs = db.collection("market_prices").get() 
        
        for doc in docs:
            d = doc.to_dict()
            # We store the ID (item_premise) and the current month/price
            existing_prices[doc.id] = {
                "month": d.get('month_year', ''), 
                "price": d.get('price_max', 0)
            }

        # 3. PREPARE UPDATES
        print("🏠 Loading premise lookup data...")
        premise_df = pd.read_csv("lookup_premise.csv", dtype={'premise_code': str})
        print("🏠 Loading items lookup data...")
        item_lookup_df = pd.read_csv("lookup_item.csv", dtype={'item_code': str})

        # 1. Standardize IDs to strings to ensure the merge is successful
        df['item_code'] = df['item_code'].astype(int).astype(str)
        df['premise_code'] = df['premise_code'].astype(float).astype(int).astype(str)
        item_lookup_df['item_code'] = item_lookup_df['item_code'].astype(str)
        premise_df['premise_code'] = premise_df['premise_code'].astype(str)

        # 2. Merge with Item Names
        # We only take the 'item' column (the name) from the lookup file
        df = df.merge(item_lookup_df[['item_code', 'item']], on='item_code', how='left')

        # 3. Merge with Premise Details (District and State)
        df = df.merge(premise_df[['premise_code', 'district', 'state']], on='premise_code', how='left')

        # 4. Now perform the GroupBy
        # Include the new columns in the aggregation so they aren't lost
        new_max_df = df.groupby(['item_code', 'premise_code']).agg({
            'price': 'max',
            'date': 'max',
            'month_year': 'first',
            'item': 'first',      # Keeps the product name
            'district': 'first',  # Keeps the district
            'state': 'first'      # Keeps the state
        }).reset_index()

        # 4. PROCESS WITH LOGIC    
        batch = db.batch()
        count = 0
        acount = 0
        
        for row in new_max_df.to_dict('records'):
            composite_id = f"{int(row['item_code'])}_{int(row['premise_code'])}"
            doc_ref = db.collection("market_prices").document(composite_id)
            
            # We use batch.set with merge=True. 
            # This will create new docs OR update existing ones without needing a .get()
            batch.set(doc_ref, {
                "item_code": int(row['item_code']),
                "item_name": row['item'],
                "premise_code": str(int(float(row['premise_code']))),
                "price_max": round(row['price'], 2),
                "last_updated": row['date'],
                "month_year": row['month_year'],
                "district": row['district'],
                "state": row['state']
            }, merge=True)
            
            count += 1
            acount += 1
            if count >= 500:
                batch.commit()
                batch = db.batch()
                count = 0
                
        batch.commit()
        print("🚀 Blind Sync Complete - No Reads Performed.")
        print(f"Updated {acount} prices for {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
        return "Successfuly sync", 200
    except Exception as e:
        print(f"Error: {e}")
        return f"Sync failed: {str(e)}", 500

    