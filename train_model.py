"""
train_model.py
Run this ONCE to train the model and save it as model.pkl
Usage: python train_model.py
"""

import pandas as pd
import joblib
from sklearn.preprocessing import MinMaxScaler, OneHotEncoder
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report

# -------------------------------------------------------
# 1. Load Data
# -------------------------------------------------------
df = pd.read_csv("data/Courses.csv")

# -------------------------------------------------------
# 2. Select Features  <-- ADD/REMOVE FEATURES HERE
# -------------------------------------------------------
feature_cols = [
    "YoB",
    "LoE_DI",
    "final_cc_cname_DI",
    "registered",
    "viewed",
    "explored",
    "nevents",
    "ndays_act",
    "nplay_video",
    "nchapters",
    "nforum_posts",
]

x = df[feature_cols].copy()
y = df["certified"]

# -------------------------------------------------------
# 3. Fill Missing Values
# -------------------------------------------------------
x["YoB"] = x["YoB"].fillna(x["YoB"].median())
x["LoE_DI"] = x["LoE_DI"].fillna("Unknown")
x["final_cc_cname_DI"] = x["final_cc_cname_DI"].fillna("Unknown/Other")

engagement_cols = ["nevents", "ndays_act", "nplay_video", "nchapters", "nforum_posts"]
x[engagement_cols] = x[engagement_cols].fillna(0)

# -------------------------------------------------------
# 4. Define Column Groups  <-- MATCH THESE WITH FEATURES
# -------------------------------------------------------
numeric_cols     = ["YoB", "registered", "viewed", "explored"]
eng_cols         = ["nevents", "ndays_act", "nplay_video", "nchapters", "nforum_posts"]
categorical_cols = ["LoE_DI", "final_cc_cname_DI"]

# -------------------------------------------------------
# 5. Build Preprocessing + Model Pipeline
# -------------------------------------------------------
preprocessor = ColumnTransformer(transformers=[
    ("numeric",     "passthrough",                                              numeric_cols),
    ("engagement",  MinMaxScaler(),                                             eng_cols),
    ("categorical", OneHotEncoder(handle_unknown="ignore", sparse_output=False), categorical_cols),
])

pipeline = Pipeline(steps=[
    ("preprocessor", preprocessor),
    ("classifier",   RandomForestClassifier(n_estimators=100, random_state=42)),
])

# -------------------------------------------------------
# 6. Train / Evaluate
# -------------------------------------------------------
x_train, x_test, y_train, y_test = train_test_split(x, y, test_size=0.2, random_state=42)

print("Training model...")
pipeline.fit(x_train, y_train)

y_pred = pipeline.predict(x_test)
print("\nClassification Report:")
print(classification_report(y_test, y_pred))

# -------------------------------------------------------
# 7. Save Model
# -------------------------------------------------------
joblib.dump(pipeline, "model.pkl")
print("\nModel saved to model.pkl")
