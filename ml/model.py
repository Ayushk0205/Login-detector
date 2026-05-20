import numpy as np
from sklearn.ensemble import IsolationForest
import pickle
import os
import pandas as pd
from pymongo import MongoClient
from dotenv import load_dotenv

# Load MONGODB_URI from parent directory .env
load_dotenv(os.path.join(os.path.dirname(__file__), "..", ".env"))

SAVED_MODELS_DIR = os.path.join(os.path.dirname(__file__), "saved_models")
DATASET_DIR = os.path.join(os.path.dirname(__file__), "dataset")

if not os.path.exists(SAVED_MODELS_DIR):
    os.makedirs(SAVED_MODELS_DIR)
if not os.path.exists(DATASET_DIR):
    os.makedirs(DATASET_DIR)

MONGODB_URI = os.getenv("MONGODB_URI")

def get_model_path(user_id):
    return os.path.join(SAVED_MODELS_DIR, f"model_{user_id}.pkl")

def get_dataset_path(user_id):
    return os.path.join(DATASET_DIR, f"dataset_{user_id}.csv")


def fetch_real_logs(user_id="global", min_samples=30):
    """
    Fetches real login log records from MongoDB and extracts behavioral features.
    Falls back to synthetic data if fewer than min_samples real records are found.
    Features: [typing_speed, time_of_day, is_new_device, is_new_ip, is_new_browser]
    """
    records = []
    try:
        if not MONGODB_URI:
            raise ValueError("MONGODB_URI not set in environment.")
        
        client = MongoClient(MONGODB_URI, serverSelectionTimeoutMS=5000)
        db = client.get_default_database()
        
        # Query filter: only pull SUCCESS logs (normal behavior baseline)
        query = {"status": "SUCCESS"}
        if user_id != "global":
            from bson import ObjectId
            try:
                query["userId"] = ObjectId(user_id)
            except Exception:
                pass  # if user_id is not a valid ObjectId, train globally

        cursor = db["loginlogs"].find(query).sort("timestamp", -1).limit(500)
        
        # Track seen IPs and browsers per user for is_new_* feature derivation
        seen_ips = set()
        seen_browsers = set()
        seen_fingerprints = set()
        
        logs_list = list(cursor)
        client.close()
        
        # Process in chronological order (oldest first for "new" detection)
        logs_list.reverse()
        
        for log in logs_list:
            typing_speed = (log.get("behaviorMetrics") or {}).get("typingSpeed", 0)
            if not typing_speed or typing_speed <= 0:
                typing_speed = 150.0  # fallback to average
            
            ts = log.get("timestamp")
            if ts:
                time_of_day = ts.hour + ts.minute / 60.0
            else:
                time_of_day = 14.0
            
            ip = log.get("ipAddress", "")
            browser = log.get("browser", "")
            fingerprint = (log.get("behaviorMetrics") or {}).get("fingerprintId", "")
            
            is_new_ip = 0 if ip in seen_ips else 1
            is_new_browser = 0 if browser in seen_browsers else 1
            is_new_device = 0 if fingerprint in seen_fingerprints else 1
            
            seen_ips.add(ip)
            seen_browsers.add(browser)
            if fingerprint:
                seen_fingerprints.add(fingerprint)
            
            records.append([typing_speed, time_of_day, is_new_device, is_new_ip, is_new_browser])
        
        print(f"[ML] Fetched {len(records)} real SUCCESS login records for user_id={user_id}")
    
    except Exception as e:
        print(f"[ML] MongoDB fetch failed: {e}. Falling back to synthetic data.")
    
    # If not enough real data, pad with synthetic normal data
    if len(records) < min_samples:
        synthetic_needed = max(min_samples - len(records), 30)
        print(f"[ML] Only {len(records)} real samples. Generating {synthetic_needed} synthetic baselines...")
        synthetic = np.random.normal(
            loc=[150, 14, 0, 0, 0],
            scale=[20, 2, 0.1, 0.1, 0.1],
            size=(synthetic_needed, 5)
        )
        synthetic[:, 2:] = np.clip(np.round(synthetic[:, 2:]), 0, 1)
        records.extend(synthetic.tolist())
    
    return np.array(records)


def train_model(user_id="global"):
    """Train Isolation Forest on real MongoDB login logs (with synthetic fallback)."""
    data = fetch_real_logs(user_id)
    
    # Clip binary features
    data[:, 2:] = np.clip(np.round(data[:, 2:]), 0, 1)
    
    # Persist dataset CSV for inspection
    df = pd.DataFrame(data, columns=["typing_speed", "time_of_day", "is_new_device", "is_new_ip", "is_new_browser"])
    df.to_csv(get_dataset_path(user_id), index=False)
    print(f"[ML] Dataset saved: {get_dataset_path(user_id)} ({len(data)} rows)")
    
    # Fit Isolation Forest
    clf = IsolationForest(n_estimators=100, contamination=0.1, random_state=42)
    clf.fit(data)
    
    # Serialize model
    with open(get_model_path(user_id), 'wb') as f:
        pickle.dump(clf, f)
    
    print(f"[ML] Successfully trained Isolation Forest for user={user_id} ({len(data)} samples).")
    return len(data)


def predict_anomaly(features, user_id="global"):
    """Predict anomaly risk score for a given feature vector."""
    model_path = get_model_path(user_id)
    
    # Fall back to global model if user-specific one doesn't exist
    if not os.path.exists(model_path):
        global_path = get_model_path("global")
        if not os.path.exists(global_path):
            train_model("global")
        model_path = global_path
    
    with open(model_path, 'rb') as f:
        clf = pickle.load(f)
    
    # features: [typing_speed, time_of_day, is_new_device, is_new_ip, is_new_browser]
    X = np.array(features).reshape(1, -1)
    
    # decision_function: lower = more anomalous, range roughly [-0.5, 0.5]
    score = clf.decision_function(X)[0]
    
    # Normalize: -0.5 (max anomaly) → 100 risk, 0.5 (normal) → 0 risk
    risk_score = max(0, min(100, int((0.5 - score) * 100)))
    
    return risk_score
