import numpy as np
from sklearn.ensemble import IsolationForest
import pickle
import os

MODEL_DIR = "models"
if not os.path.exists(MODEL_DIR):
    os.makedirs(MODEL_DIR)

def get_model_path(user_id):
    return os.path.join(MODEL_DIR, f"model_{user_id}.pkl")

def train_model(user_id="global"):
    # Mock training data generation
    # Features: [typing_speed, time_of_day, is_new_device, is_new_ip, is_new_browser]
    
    # Generate "normal" data (low typing speed variance, usual time, not new device/ip)
    normal_data = np.random.normal(loc=[150, 14, 0, 0, 0], scale=[20, 2, 0.1, 0.1, 0.1], size=(100, 5))
    
    # Clip binary values to 0
    normal_data[:, 2:] = np.clip(np.round(normal_data[:, 2:]), 0, 1)
    
    # Train Isolation Forest
    clf = IsolationForest(n_estimators=100, contamination=0.1, random_state=42)
    clf.fit(normal_data)
    
    # Save model
    with open(get_model_path(user_id), 'wb') as f:
        pickle.dump(clf, f)

def predict_anomaly(features, user_id="global"):
    model_path = get_model_path(user_id)
    
    # If user-specific model doesn't exist, use global, or train global if missing
    if not os.path.exists(model_path):
        if not os.path.exists(get_model_path("global")):
            train_model("global")
        model_path = get_model_path("global")
        
    with open(model_path, 'rb') as f:
        clf = pickle.load(f)
        
    # features needs to be 2D array
    X = np.array(features).reshape(1, -1)
    
    # predict returns 1 for inliers, -1 for outliers
    # decision_function returns average anomaly score, lower means more abnormal
    score = clf.decision_function(X)[0]
    
    # Normalize score to 0-100 risk score
    # Usually decision_function values are between -0.5 and 0.5 roughly.
    # We want -0.5 (high anomaly) to map to 100 risk, and 0.5 (normal) to map to 0 risk.
    risk_score = max(0, min(100, int((0.5 - score) * 100)))
    
    return risk_score
