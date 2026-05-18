import numpy as np
from sklearn.ensemble import IsolationForest
import pickle
import os
import pandas as pd

SAVED_MODELS_DIR = os.path.join(os.path.dirname(__file__), "saved_models")
DATASET_DIR = os.path.join(os.path.dirname(__file__), "dataset")

if not os.path.exists(SAVED_MODELS_DIR):
    os.makedirs(SAVED_MODELS_DIR)
if not os.path.exists(DATASET_DIR):
    os.makedirs(DATASET_DIR)

def get_model_path(user_id):
    return os.path.join(SAVED_MODELS_DIR, f"model_{user_id}.pkl")

def get_dataset_path(user_id):
    return os.path.join(DATASET_DIR, f"dataset_{user_id}.csv")

def train_model(user_id="global"):
    # Generate high fidelity simulated "normal" user dataset
    # Features: [typing_speed, time_of_day, is_new_device, is_new_ip, is_new_browser]
    
    # Normally users type around 150 WPM, log in during work hours (14:00), on their own device/ip/browser (0)
    normal_data = np.random.normal(loc=[150, 14, 0, 0, 0], scale=[20, 2, 0.1, 0.1, 0.1], size=(100, 5))
    
    # Clip binary features to 0 or 1
    normal_data[:, 2:] = np.clip(np.round(normal_data[:, 2:]), 0, 1)
    
    # Persist dataset CSV
    df = pd.DataFrame(normal_data, columns=["typing_speed", "time_of_day", "is_new_device", "is_new_ip", "is_new_browser"])
    df.to_csv(get_dataset_path(user_id), index=False)
    
    # Fit Isolation Forest
    clf = IsolationForest(n_estimators=100, contamination=0.1, random_state=42)
    clf.fit(normal_data)
    
    # Serialize model pickle
    with open(get_model_path(user_id), 'wb') as f:
        pickle.dump(clf, f)
        
    print(f"Successfully trained Isolation Forest for user={user_id} and persisted model.")

def predict_anomaly(features, user_id="global"):
    model_path = get_model_path(user_id)
    
    # If user-specific model doesn't exist, check/train global model
    if not os.path.exists(model_path):
        global_path = get_model_path("global")
        if not os.path.exists(global_path):
            train_model("global")
        model_path = global_path
        
    with open(model_path, 'rb') as f:
        clf = pickle.load(f)
        
    # features needs to be a 2D array: [typing_speed, time_of_day, is_new_device, is_new_ip, is_new_browser]
    X = np.array(features).reshape(1, -1)
    
    # decision_function returns average anomaly score, lower means more abnormal
    score = clf.decision_function(X)[0]
    
    # Normalize score to 0-100 risk score
    # Typically IsolationForest decision_function values fall roughly in the range [-0.5, 0.5].
    # Map -0.5 (abnormal) -> 100 risk, and 0.5 (normal) -> 0 risk.
    risk_score = max(0, min(100, int((0.5 - score) * 100)))
    
    return risk_score
