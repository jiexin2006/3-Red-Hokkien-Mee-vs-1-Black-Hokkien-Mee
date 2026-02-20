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
        
        # 3. Get the average price for each item for "Today" (latest date in file)
        latest_date = df['date'].max()
        daily_summary = df[df['date'] == latest_date]
        avg_prices = daily_summary.groupby('item_code')['price'].mean().reset_index()

        # 4. Upload to Firestore
        if isinstance(latest_date, date) and not isinstance(latest_date, datetime):
            firestore_date = datetime.combine(latest_date, time.min)
        else:
            firestore_date = latest_date
        # batch = db.batch()
        # for _, row in avg_prices.iterrows():
        #     item_id = str(int(row['item_code']))
        #     doc_ref = db.collection("market_prices").document(item_id)
    
        #     batch.set(doc_ref, {
        #         "price_avg": round(row['price'], 2),
        #         "last_updated": firestore_date,
        #         "status": "verified"
        #     }, merge=True)
        
        # batch.commit()
        # Prepare the list of records
        records = avg_prices.to_dict('records')

        print(f"Updating {len(avg_prices)} prices for {firestore_date}")

        # Upload in chunks of 500 to stay within Firestore limits
        for i in range(0, len(records), 500):
            batch = db.batch()
            chunk = records[i : i + 500]
            
            for row in chunk:
                item_id = str(int(row['item_code']))
                doc_ref = db.collection("market_prices").document(item_id)
                
                batch.set(doc_ref, {
                    "price_avg": round(row['price'], 2),
                    "last_updated": firestore_date,
                    "status": "verified"
                }, merge=True)
            
            batch.commit() # Send 500 items at once
        return f"Successfully synced {len(avg_prices)} items for {latest_date}", 200

    except Exception as e:
        print(f"Error: {e}")
        return f"Sync failed: {str(e)}", 500

    