"""
app.py  –  Flask backend for Dropout Risk Prediction
Run: python app.py
"""

from flask import Flask, request, jsonify, render_template
import joblib
import pandas as pd

app = Flask(__name__)

# Load the trained sklearn pipeline (preprocessor + model)
model = joblib.load("model.pkl")


# -------------------------------------------------------
# Risk thresholds  <-- CHANGE THESE TO ADJUST SENSITIVITY
# -------------------------------------------------------
def assign_risk(prob):
    """Convert certification probability to dropout risk label."""
    if prob < 0.4:
        return "High Risk"      # very unlikely to certify  → high dropout risk
    elif prob < 0.7:
        return "Medium Risk"    # somewhat likely to certify
    else:
        return "Low Risk"       # likely to certify → low dropout risk


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/predict", methods=["POST"])
def predict():
    try:
        data = request.get_json(force=True)

        # -------------------------------------------------------
        # Feature extraction  <-- ADD/REMOVE FIELDS HERE
        # Must match the features used in train_model.py
        # -------------------------------------------------------
        features = {
            "YoB":                 float(data["YoB"]),
            "LoE_DI":              str(data["LoE_DI"]),
            "final_cc_cname_DI":   str(data["final_cc_cname_DI"]),
            "registered":          int(data["registered"]),
            "viewed":              int(data["viewed"]),
            "explored":            int(data["explored"]),
            "nevents":             float(data["nevents"]),
            "ndays_act":           float(data["ndays_act"]),
            "nplay_video":         float(data["nplay_video"]),
            "nchapters":           float(data["nchapters"]),
            "nforum_posts":        float(data["nforum_posts"]),
        }

        df = pd.DataFrame([features])

        # Probability of getting certified (class = 1)
        prob = model.predict_proba(df)[0][1]
        risk = assign_risk(prob)

        return jsonify({
            "risk":        risk,
            "probability": round(float(prob), 4),
        })

    except KeyError as e:
        return jsonify({"error": f"Missing field: {e}"}), 400
    except Exception as e:
        return jsonify({"error": str(e)}), 500


if __name__ == "__main__":
    app.run(debug=True, host="0.0.0.0", port=5000)
