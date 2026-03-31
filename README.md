# AI Drug Toxicity Predictor

An enterprise-grade, AI-powered web application that predicts whether a chemical compound is toxic or non-toxic using a Random Forest machine learning model trained on molecular descriptor data (inspired by the Tox21 dataset).

## Features

- **Predictive ML Model:** Built with `scikit-learn` (Random Forest Classifier) that processes molecular descriptors.
- **Batch Processing:** Upload a CSV file containing datasets to run batch predictions seamlessly.
- **REST API Validation:** Robust backend running on Python Flask.
- **Modern Dashboard:** Built using React and Recharts, offering real-time analytics and visualizations on feature importance.
- **Stunning UI:** Employs a dark, glassmorphism aesthetic inspired by neo-brutalism and health-tech trends.

## Project Structure

```text
CODECURE/
├── backend/
│   ├── app.py              # Flask server and ML training pipeline
│   ├── requirements.txt    # Python dependencies
│   ├── dataset.csv         # Synthetic molecular descriptor dataset (auto-generated)
│   └── model.pkl           # Saved Random Forest model (auto-generated)
├── frontend/
│   ├── src/                # React components and pages
│   ├── package.json        
│   └── vite.config.js
└── README.md
```

## How to Run Locally

### 1. Start the Backend

1. Open your terminal and navigate to the `backend` folder:
   ```bash
   cd backend
   ```
2. Create and activate a Python virtual environment:
   ```bash
   # On Windows:
   python -m venv venv
   .\venv\Scripts\activate
   
   # On Mac/Linux:
   python3 -m venv venv
   source venv/bin/activate
   ```
3. Install the required packages:
   ```bash
   pip install -r requirements.txt
   ```
4. Run the Flask Server:
   ```bash
   python app.py
   ```
   *Note: On the first run, `app.py` will automatically generate a mock `dataset.csv` and train the `model.pkl`.*

### 2. Start the Frontend

1. Open a new, separate terminal and navigate to the `frontend` folder:
   ```bash
   cd frontend
   ```
2. Install the Node.js packages:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
4. Open your browser and navigate to the URL provided by Vite (usually `http://localhost:5173`).

---

## Deployment (Bonus)

- **Frontend (Vercel)**: Simply connect this GitHub repository to Vercel and set the Root Directory to `frontend`. Use the build command `npm run build` and publish directory `dist`.
- **Backend (Render)**: Connect the repository to Render as a Web Service. Set Root Directory to `backend`, Build command to `pip install -r requirements.txt`, and Start command to `gunicorn app:app`.

*Note: For production, ensure you change the CORS configuration and setup deployment-specific Environment Variables.*
