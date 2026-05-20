from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from model import predict_anomaly, train_model

app = FastAPI(title="Suspicious Login Detector ML Service")

class LoginData(BaseModel):
    user_id: str
    typing_speed: float
    time_of_day: float  # e.g., hour of day
    is_new_device: int  # 0 or 1
    is_new_ip: int      # 0 or 1
    is_new_browser: int # 0 or 1

@app.post("/analyze")
def analyze_login(data: LoginData):
    try:
        # Features array mapping: [typing_speed, time_of_day, is_new_device, is_new_ip, is_new_browser]
        features = [
            data.typing_speed,
            data.time_of_day,
            data.is_new_device,
            data.is_new_ip,
            data.is_new_browser
        ]
        
        risk_score = predict_anomaly(features, data.user_id)
        
        return {
            "status": "success",
            "risk_score": risk_score,
            "is_anomalous": risk_score > 70
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/train")
def trigger_training(user_id: str = "global"):
    try:
        sample_count = train_model(user_id)
        return {
            "status": "success",
            "message": f"Isolation Forest model for user={user_id} trained on {sample_count} samples.",
            "sample_count": sample_count
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
