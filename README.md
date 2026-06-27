##CreditGuard — Loan Default Risk Detection

![Python](https://img.shields.io/badge/Python-3.10+-blue?logo=python)
![Scikit-Learn](https://img.shields.io/badge/Scikit--Learn-1.3+-orange?logo=scikit-learn)
![React](https://img.shields.io/badge/React-18+-61DAFB?logo=react)
![Flask](https://img.shields.io/badge/Flask-3.0+-black?logo=flask)
![License](https://img.shields.io/badge/License-MIT-green)
![Status](https://img.shields.io/badge/Status-Active-brightgreen)

> An AI-powered loan default risk detection system built with Random Forest ML model, Flask backend, and React frontend. Predicts whether a loan application is **Legitimate** or at **High Default Risk** with confidence percentage.

---

## 🧠 What It Does

A user fills in 10 loan applicant details. The React frontend sends the data to a Flask API which loads a trained Random Forest model and returns:

- **Prediction** — Legitimate or Default
- **Probability** — Default risk percentage
- **Visual dashboard** — Gauge chart, bar chart, risk breakdown

---

## 📊 Model Performance

| Metric | Score |
|--------|-------|
| Algorithm | Random Forest |
| Test Accuracy | 92.3% |
| F1 Score | 0.89 |
| Cohen's Kappa | 0.84 |
| Training Samples | 32,000 |
| Features | 10 |
| Target Classes | 2 (Legitimate / Default) |

---

## 🗂️ Dataset

**Source:** [Credit Risk Dataset — Kaggle](https://www.kaggle.com/datasets/laotse/credit-risk-dataset)

| Column | Description |
|--------|-------------|
| `person_age` | Applicant age |
| `person_income` | Annual income |
| `person_emp_length` | Employment length in years |
| `loan_amnt` | Loan amount requested |
| `loan_int_rate` | Interest rate percentage |
| `loan_percent_income` | Loan to income ratio |
| `cb_person_cred_hist_length` | Credit history length |
| `loan_intent` | Purpose of loan |
| `loan_grade` | Credit grade A to G |
| `cb_person_default_on_file` | Previous default Y or N |
| `loan_status` | **TARGET** — 0 Legitimate, 1 Default |

---

## 🏗️ Project Structure

```
CreditGuard/
│
├── backend/
│   ├── main.py                    ← Flask API
│   ├── requirements.txt
│   └── model/
│       └── loan_model.pkl         ← Trained ML model
│
├── frontend/
│   ├── src/
│   │   ├── routes/
│   │   │   ├── index.tsx          ← Home page
│   │   │   ├── assessment.tsx     ← Input form
│   │   │   └── results.tsx        ← Results dashboard
│   │   └── components/
│   │       └── VisualRiskDashboard.tsx
│   └── package.json
│
├── loan_fraud_detection.ipynb     ← Training notebook
├── credit_risk_dataset.csv        ← Dataset
├── model_evaluation.png           ← Confusion matrix + feature importance
└── README.md
```

---

## ⚙️ ML Pipeline

```
Load CSV Dataset
      ↓
Drop nulls → Encode categoricals (LabelEncoder)
      ↓
Train / Test Split (80% / 20%, stratified)
      ↓
Random Forest (n_estimators=100, class_weight=balanced)
      ↓
Evaluate → Accuracy, F1, Cohen Kappa, Confusion Matrix
      ↓
Save → loan_model.pkl (compressed)
      ↓
Flask API loads pkl → serves predictions
```

---

## 🔌 API Reference

### GET /health
```json
{ "status": "ok", "model": "loaded" }
```

### POST /predict
**Request:**
```json
{
  "person_age": 28,
  "person_income": 450000,
  "person_emp_length": 3,
  "loan_amnt": 50000,
  "loan_int_rate": 11.5,
  "loan_percent_income": 0.11,
  "cb_person_cred_hist_length": 4,
  "loan_intent": "PERSONAL",
  "loan_grade": "B",
  "cb_person_default_on_file": "N"
}
```

**Response:**
```json
{
  "success": true,
  "prediction": 0,
  "label": "Legitimate",
  "probability": 12.3
}
```

---

## 🚀 How to Run

### Backend

```bash
cd backend
pip install -r requirements.txt
python main.py
```

Runs on `http://localhost:5000`

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Runs on `http://localhost:5173`

---

## 📈 Model Evaluation

![Model Evaluation](model_evaluation.png)

---

## ⚠️ Disclaimer

CreditGuard is a **Machine Learning college project** built by a second year AI/ML engineering student. This prediction is **NOT financial advice.** Never make real loan approval decisions based solely on this tool.

---

## 👨‍💻 Built By

**Pratik Mali** — Second Year B.Tech AI/ML Engineering Student

[![GitHub](https://img.shields.io/badge/GitHub-Prateek--Mali-black?logo=github)](https://github.com/Prateek-Mali)

---

*Built with scikit-learn · Flask · React · Recharts · Tailwind CSS***
