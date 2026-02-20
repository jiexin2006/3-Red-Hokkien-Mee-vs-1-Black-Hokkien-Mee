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
        # 1. OpenDOSM URL for Feb 2026 (updates monthly)
        # In production, you'd generate this URL dynamically based on the current date.
        DATA_URL = "https://storage.data.gov.my/pricecatcher/pricecatcher_2026-02.parquet"
        
        # 2. Download and Read data using Pandas (very fast for Parquet)
        print("Fetching latest prices from OpenDOSM...")
        df = pd.read_parquet(DATA_URL)
                
        # 1. Ensure the date column is in proper datetime format
        df['date'] = pd.to_datetime(df['date'])
        # 2. Sort the entire dataframe by date (newest at the bottom)
        df = df.sort_values('date', ascending=True)
        # 3. Drop duplicates for 'item_code', keeping only the LAST (most recent) one
        latest_prices_df = df.drop_duplicates(subset=['item_code'], keep='last')
        # 4. Now we have one row per item. Let's calculate the average for those records.
        avg_prices = latest_prices_df.groupby('item_code')['price'].mean().reset_index()
        # 5. We still need a date for the 'last_updated' field. 
        records = avg_prices.to_dict('records')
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

    