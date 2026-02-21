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
        print("🧠 Caching existing database prices...")
        existing_prices = {}
        docs = db.collection("market_prices").stream() # stream() is faster for large sets
        for doc in docs:
            data = doc.to_dict()
            # Key: "item_premise", Value: (month, price)
            existing_prices[doc.id] = {
                "month": data.get('month_year', ''),
                "price": data.get('price_max', 0)
            }

        # 3. PREPARE UPDATES
        new_max_df = df.groupby(['item_code', 'premise_code']).agg({
            'price': 'max',
            'date': 'max',
            'month_year': 'first'
        }).reset_index()

        # 4. PROCESS WITH LOGIC
        batch = db.batch()
        count = 0
        acount = 0

        for row in new_max_df.to_dict('records'):
            composite_id = f"{int(row['item_code'])}_{int(row['premise_code'])}"
            
            # Check our local dictionary instead of calling Firestore
            existing = existing_prices.get(composite_id)
            
            # 1. Prepare the core price data
            update_payload = {
                "price_max": round(row['price'], 2),
                "last_updated": row['date'],
                "month_year": row['month_year']
            }

            should_write = False

            if not existing:
                # CASE: NEW RECORD
                # We MUST add the static metadata (Name, District, State) here
                update_payload.update({
                    "item_code": int(row['item_code']),
                    "item_name": row.get('item', 'Unknown Item'),
                    "premise_code": str(int(float(row['premise_code']))),
                    "district": row.get('district', 'Unknown District'),
                    "state": row.get('state', 'Unknown State')
                })
                should_write = True
            else:
                # CASE: EXISTING RECORD
                is_new_month = row['month_year'] > existing['month']
                is_higher_price = (row['month_year'] == existing['month']) and (row['price'] > existing['price'])
                
                if is_new_month or is_higher_price:
                    should_write = True

            if should_write:
                doc_ref = db.collection("market_prices").document(composite_id)
                # Use merge=True as a safety net
                batch.set(doc_ref, update_payload, merge=True)
                count += 1
                acount += 1
                if count >= 499: # Batch limit
                    batch.commit()
                    batch = db.batch()
                    count = 0
                    
        batch.commit()
        print(f"Updated {acount} prices for {datetime.now().strftime("%Y-%m-%d %H:%M:%S")}")
        return "Successfuly sync", 200
    except Exception as e:
        print(f"Error: {e}")
        return f"Sync failed: {str(e)}", 500


def start_sync(request):
    print("Connected to Firebase without local keys")
    
    try:
        # 1. Dynamic OpenDOSM URL (updates monthly)
        year = date.today().year
        month = str(date.today().month).zfill(2)
        DATA_URL = f"https://storage.data.gov.my/pricecatcher/pricecatcher_{year}-{month}.parquet"
        
        # 2. Download and Read data using Pandas (very fast for Parquet)
        print("Fetching latest prices from OpenDOSM...")
        df = pd.read_parquet(DATA_URL)

        # 2. Load Lookup Tables
        premise_df = pd.read_csv("lookup_premise.csv", dtype={'premise_code': str})
        item_lookup_df = pd.read_csv("lookup_item.csv", dtype={'item_code': str})
        
        # 3. Clean IDs for reliable merging
        df['item_code'] = df['item_code'].astype(int).astype(str)
        df['premise_code'] = df['premise_code'].astype(float).astype(int).astype(str)
        
        # 4. Merge Data (Add District and Item Name)
        df = df.merge(premise_df[['premise_code', 'district']], on='premise_code', how='left')
        df = df.merge(item_lookup_df[['item_code', 'item']], on='item_code', how='left')
                
        # 1. Ensure the date column is in proper datetime format
        df['date'] = pd.to_datetime(df['date'])
        # 2. Sort the entire dataframe by date (newest at the bottom)
        df = df.sort_values('date', ascending=True)
        # 3. Drop duplicates for 'item_code', keeping only the LAST (most recent) one
        latest_updates = df.drop_duplicates(subset=['item_code', 'premise_code'], keep='last')
        # 4. Now we have one row per item. Let's calculate the average for those records.
        avg_prices = latest_prices_df.groupby('item_code')['price'].mean().reset_index()
        # 5. We still need a date for the 'last_updated' field. 
        records = latest_updates.to_dict('records')
        # Create a mapping of item_code to its specific latest date
        date_map = latest_prices_df.set_index('item_code')['date'].to_dict()
        # Prepare the list of records
        records = avg_prices.to_dict('records')

        print(f"Updating {len(avg_prices)} prices for {datetime.now().strftime("%Y-%m-%d %H:%M:%S")}")

        for i in range(0, len(records), 500):
            batch = db.batch()
            chunk = records[i : i + 500]
            
            for row in chunk:
                item_code = row['item_code']
                item_id = str(int(item_code))
                
                # Get the specific latest date for THIS item
                raw_date = date_map.get(item_code)
                
                # Convert to Firestore-compatible datetime
                if isinstance(raw_date, date) and not isinstance(raw_date, datetime):
                    firestore_date = datetime.combine(raw_date, time.min)
                else:
                    firestore_date = raw_date

                doc_ref = db.collection("market_prices").document(item_id)
                batch.set(doc_ref, {
                    "price_avg": round(row['price'], 2),
                    "last_updated": firestore_date,
                    "status": "verified"
                }, merge=True)
            
            batch.commit()
        return f"Successfully synced {len(avg_prices)}", 200

    except Exception as e:
        print(f"Error: {e}")
        return f"Sync failed: {str(e)}", 500

    