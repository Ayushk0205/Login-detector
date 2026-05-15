from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from model import predict_anomaly, train_model

app = FastAPI(title="Suspicious Login Detection ML API")

class LoginData(BaseModel):
    user_id: str
    typing_speed: float
    time_of_day: float # e.g. hour of day
    is_new_device: int # 0 or 1
    is_new_ip: int # 0 or 1
    is_new_browser: int # 0 or 1

@app.post("/analyze")
def analyze_login(data: LoginData):
    """
    Analyzes a login event and returns an anomaly/risk score (0-100).
    """
    try:
        # Convert incoming data to model input format
        features = [
            data.typing_speed,
            data.time_of_day,
            data.is_new_device,
            data.is_new_ip,
            data.is_new_browser
        ]
        
        # Get risk score (0-100)
        risk_score = predict_anomaly(features, data.user_id)
        
        return {
            "status": "success",
            "risk_score": risk_score,
            "is_anomalous": risk_score > 70
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/train")
def trigger_training():
    """
    Triggers model re-training.
    """
    train_model()
    return {"status": "success", "message": "Model re-trained successfully"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
