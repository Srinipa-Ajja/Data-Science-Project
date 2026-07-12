# 🎓 MOOC Student Retention & Dropout Risk Predictor

An end-to-end Machine Learning pipeline and interactive web dashboard built to analyze, predict, and visualize student retention in Massive Open Online Courses (MOOCs). Powered by a Random Forest Classifier and a sleek glassmorphic Flask web interface.

---

## 📊 Project Overview

Predicting student retention in online education is crucial for active interventions. This project processes the landmark **HarvardX-MITx Person-Course Dataset** (~641k records) to determine a student's likelihood of certifying or dropping out of a course. The model takes into account:
1. **Demographics:** Year of Birth (YoB), Level of Education (LoE), and Country.
2. **Engagement Metrics:** Activity days, total interaction events, videos played, chapters accessed, and forum posts.

The system calculates a real-time risk level:
- **Low Risk:** High probability of certification (≥ 70%)
- **Medium Risk:** Moderate probability (40% - 70%)
- **High Risk:** Low probability (< 40%)

---

## 🛠️ System Architecture

The following diagram represents the end-to-end data pipeline and web application flow:

```mermaid
flowchart TD
    subgraph Data Layer
        A[HXPC13_DI_v3_0.csv] -->|Pandas Load| B[Raw Dataframe]
    end

    subgraph Preprocessing & ML Pipeline
        B -->|Feature Selection| C[Numerical & Categorical Columns]
        C --> D[Column Transformer]
        D -->|Numeric: Min-Max Scaling| E[Scaled Numerical Data]
        D -->|Categorical: One-Hot Encoding| F[Encoded Categorical Data]
        E & F --> G[Random Forest Classifier]
        G -->|Model Serialization| H[model.pkl]
    end

    subgraph REST API Backend
        H -->|Joblib Load| I[Flask Web Server]
        J[Web Front-End Form] -->|POST JSON Payload| I
        I -->|Inference & Risk Logic| K[Risk Label & Probability]
        K -->|JSON Response| L[Web Front-End JS]
    end

    subgraph User Interface
        L -->|Animate Gauge & Indicators| M[Interactive Glassmorphic UI]
    end
```

---

## 📈 Model Performance & Evaluation

Because MOOC datasets are highly imbalanced (only ~2.8% of enrolled students successfully earn a certificate), we optimize both for overall accuracy and minority class performance (F1-Score).

### Metrics Summary:
- **Overall Accuracy:** `99.0%`
- **Minority Class (Certified) F1-Score:** `0.79` (Precision: `80%`, Recall: `78%`)
- **Weighted F1-Score:** `0.99`
- **Macro Average F1-Score:** `0.89`

### Classification Report Details:
```text
              precision    recall  f1-score   support

Not Certified       0.99      0.99      0.99    124,635
    Certified       0.80      0.78      0.79      3,593

     accuracy                           0.99    128,228
    macro avg       0.90      0.89      0.89    128,228
 weighted avg       0.99      0.99      0.99    128,228
```

---

## 💻 Tech Stack

- **Core Framework:** `Python 3.10`
- **Machine Learning Libraries:** `scikit-learn`, `pandas`, `numpy`, `joblib`
- **Backend API:** `Flask` (Python)
- **Frontend Dashboard:** `HTML5`, `Vanilla CSS` (Glassmorphism & animations), `JavaScript` (DOM Manipulation & SVG Rendering)

---

## 🚀 Quickstart Guide

### 1. Setup Environment
Clone the repository and install dependencies:
```bash
pip install -r requirements.txt
```

### 2. Train the Model
Make sure the dataset is placed at `data/Courses.csv`, then run the model training script:
```bash
python train_model.py
```
This trains the random forest pipeline and serializes it to `model.pkl`.

### 3. Run the Web Application
Launch the Flask development server:
```bash
python app.py
```
Open your browser and navigate to `http://localhost:5000` to interact with the dashboard.
