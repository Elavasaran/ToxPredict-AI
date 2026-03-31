import os
import traceback
import pandas as pd
import numpy as np
import joblib
from flask import Flask, request, jsonify
from flask_cors import CORS
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.impute import SimpleImputer
from sklearn.pipeline import Pipeline

app = Flask(__name__)
CORS(app)

DATA_PATH = 'dataset.csv'
MODEL_PATH = 'model.pkl'
FEATURES = ['MolecularWeight', 'LogP', 'NumHDonors', 'NumHAcceptors', 'TPSA']

def create_sample_dataset():
    if not os.path.exists(DATA_PATH):
        np.random.seed(42)
        n_samples = 1500
        data = {
            'MolecularWeight': np.random.uniform(100, 800, n_samples),
            'LogP': np.random.uniform(-2, 7, n_samples),
            'NumHDonors': np.random.poisson(2, n_samples),
            'NumHAcceptors': np.random.poisson(4, n_samples),
            'TPSA': np.random.uniform(20, 200, n_samples)
        }
        df = pd.DataFrame(data)
        
        # Inject some missing values
        for col in FEATURES:
            mask = np.random.rand(n_samples) < 0.05
            df.loc[mask, col] = np.nan
        
        # Generate synthetic target
        # Higher MW, higher LogP often relates to higher toxicity in primitive models
        prob = 1 / (1 + np.exp(-(df['LogP'] * 0.5 + df['MolecularWeight'] * 0.005 - 2)))
        # Fill NaN for prob calculation
        prob = prob.fillna(0.5)
        df['Toxic'] = (np.random.rand(n_samples) < prob).astype(int)
        
        df.to_csv(DATA_PATH, index=False)
        print("Sample dataset created at", DATA_PATH)

def train_model():
    df = pd.read_csv(DATA_PATH)
    
    X = df[FEATURES]
    y = df['Toxic']
    
    # 3. Preprocess data: Handle missing values, Normalize features
    # 4. Train ML model: Random Forest
    pipeline = Pipeline([
        ('imputer', SimpleImputer(strategy='mean')),
        ('scaler', StandardScaler()),
        ('classifier', RandomForestClassifier(n_estimators=100, random_state=42))
    ])
    
    pipeline.fit(X, y)
    
    # Save model using joblib
    joblib.dump(pipeline, MODEL_PATH)
    print("Model trained and saved to", MODEL_PATH)
    return pipeline

def get_model():
    if not os.path.exists(MODEL_PATH):
        return train_model()
    return joblib.load(MODEL_PATH)

# Initialize dataset and model on startup
create_sample_dataset()
get_model()

@app.route('/predict', methods=['POST'])
def predict():
    try:
        model = get_model()
        
        if request.content_type == 'application/json':
            data = request.json
        else:
            data = request.form
        
        # Check if CSV file is uploaded
        if 'file' in request.files:
            file = request.files['file']
            if file.filename.endswith('.csv'):
                df_input = pd.read_csv(file)
                # Filter for missing feature columns
                missing_cols = [col for col in FEATURES if col not in df_input.columns]
                if missing_cols:
                    return jsonify({'error': f'Missing columns: {missing_cols}'}), 400
                
                predictions = model.predict(df_input[FEATURES])
                probabilities = model.predict_proba(df_input[FEATURES])[:, 1]
                
                results = []
                for idx, (pred, prob) in enumerate(zip(predictions, probabilities)):
                    result = {
                        'id': int(idx),
                        'prediction': 'Toxic' if pred == 1 else 'Non-toxic',
                        'confidence': float(prob if pred == 1 else 1 - prob) * 100
                    }
                    results.append(result)
                return jsonify({'batch_results': results})
                
        # Single prediction
        input_data = {}
        for feature in FEATURES:
            if feature not in data:
                return jsonify({'error': f'Missing feature: {feature}'}), 400
            input_data[feature] = float(data[feature])
            
        df_input = pd.DataFrame([input_data])
        
        prediction = model.predict(df_input)[0]
        probabilities = model.predict_proba(df_input)[0]
        
        confidence = probabilities[1] if prediction == 1 else probabilities[0]
        
        return jsonify({
            'prediction': 'Toxic' if prediction == 1 else 'Non-toxic',
            'confidence_percent': float(confidence) * 100
        })
    except Exception as e:
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500

@app.route('/stats', methods=['GET'])
def stats():
    try:
        if not os.path.exists(DATA_PATH):
            return jsonify({'error': 'Dataset not found'}), 404
            
        df = pd.read_csv(DATA_PATH)
        
        # Dataset stats (Toxic vs Non-toxic)
        toxic_count = int((df['Toxic'] == 1).sum())
        non_toxic_count = int((df['Toxic'] == 0).sum())
        total_count = len(df)
        
        model = get_model()
        classifier = model.named_steps['classifier']
        importances = classifier.feature_importances_
        
        feature_importance = [
            {'feature': f, 'importance': float(imp)} 
            for f, imp in zip(FEATURES, importances)
        ]
        feature_importance = sorted(feature_importance, key=lambda x: x['importance'], reverse=True)
        
        metadata = {
            'total_samples': total_count,
            'toxic_samples': toxic_count,
            'non_toxic_samples': non_toxic_count,
            'toxic_percentage': (toxic_count / total_count) * 100 if total_count > 0 else 0,
            'feature_importance': list(feature_importance)
        }
        
        return jsonify(metadata)
    except Exception as e:
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
