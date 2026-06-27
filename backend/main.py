import joblib
import pandas as pd
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

model_data = joblib.load("model/loan_model.pkl")
model = model_data["model"]
encoders = model_data["encoders"]
feature_names = model_data["feature_names"]


class LoanInput(BaseModel):
    person_age: float
    person_income: float
    person_home_ownership: str
    person_emp_length: float
    loan_intent: str
    loan_grade: str
    loan_amnt: float
    loan_int_rate: float
    loan_percent_income: float
    cb_person_default_on_file: str
    cb_person_cred_hist_length: float


@app.post("/predict")
def predict(data: LoanInput):
    df = pd.DataFrame([data.dict()])

    for col, encoder in encoders.items():
        df[col] = encoder.transform(df[col])

    prediction = model.predict(df[feature_names])[0]
    probabilities = model.predict_proba(df[feature_names])[0]

    return {
        "prediction": int(prediction),
        "repayment_probability": round(float(probabilities[0]) * 100, 1),
        "default_probability": round(float(probabilities[1]) * 100, 1),
    }


@app.get("/health")
def health():
    return {"status": "ok", "model": "RandomForestClassifier", "features": feature_names}
