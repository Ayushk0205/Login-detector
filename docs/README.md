# SecGuard: Suspicious Login Detector Documentation

SecGuard is a state-of-the-art behavioral cybersecurity system that detects anomalous login requests utilizing a combination of geographic velocity checks, browser fingerprint layers, and real-time Python machine learning Isolation Forest classifiers.

---

## System Architecture Overview

```mermaid
graph TD
    Client[Client Browser UI] -->|1. Credentials + Telemetry| NextApp[Next.js App Server]
    NextApp -->|2. Geo IP Lookup| GeoAPI[Geo IP Lookup Service]
    NextApp -->|3. Fetch Login History| Mongo[(MongoDB)]
    NextApp -->|4. Behavioral Analysis| MLService[FastAPI ML Service]
    MLService -->|5. Predict Score| IsolationForest[Isolation Forest Models]
    MLService -->|6. Anomaly Report| NextApp
    NextApp -->|7. Security Challenges / MFA| Client
```

### 1. Keystroke Pattern Telemetry
Captures the timing dynamics of the user's keystrokes:
* **Dwell Time**: Duration a key remains pressed down.
* **Flight Time**: Latency between releasing a key and pressing the next one.
* **WPM (Words Per Minute)**: Overall typing speed value.

### 2. Geographical Velocity (Impossible Travel)
Using the Haversine formula, SecGuard calculates physical travel distance and speed between consecutive authentications:
$$\text{Speed} = \frac{\text{Distance (Haversine)}}{\text{Time Delta (Hours)}}$$
If speed exceeds **800 km/h** (commercial flight jet speed limits), the attempt is locked and challenged.

### 3. Machine Learning Classification
* **Model**: Scikit-Learn `IsolationForest`
* **Features Matrix**: `[typing_speed, time_of_day, is_new_device, is_new_ip, is_new_browser]`
* **Location**: Python service loads user-specific models or global baselines dynamically.

---

## Quick Start Guide

### Running via Docker Compose
To launch the complete application stack (Next.js, FastAPI ML service, MongoDB):
```bash
docker-compose up --build
```
This serves:
* Frontend App: `http://localhost:3000`
* FastAPI Backend: `http://localhost:8000`
* MongoDB: `http://localhost:27017`

### Running Locally (Development)
1. **Launch Python ML Service**:
   ```bash
   cd ml
   pip install -r requirements.txt
   python app.py
   ```
2. **Launch Next.js App**:
   ```bash
   npm install
   npm run dev
   ```
