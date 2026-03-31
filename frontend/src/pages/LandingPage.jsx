import { Link } from 'react-router-dom';
import { ArrowRight, Shield, Zap, Database } from 'lucide-react';
import React from 'react';

const LandingPage = () => {
  return (
    <div className="hero">
      <div className="glow-effect" style={{ borderRadius: '50px' }}>
        <div style={{ background: 'rgba(255,255,255,0.03)', padding: '10px 20px', borderRadius: '50px', border: '1px solid var(--glass-border)' }}>
          <span className="text-gradient" style={{ fontWeight: 600 }}>Tox21 Dataset Trained</span>
        </div>
      </div>
      
      <h1>
        Predict Chemical <br />
        <span className="text-gradient">Toxicity with AI</span>
      </h1>
      
      <p>
        An enterprise-grade, healthcare AI platform designed to analyze molecular structures
        and predict their toxicological profiles with high accuracy.
      </p>

      <div style={{ display: 'flex', gap: '20px', marginTop: '20px' }}>
        <Link to="/predict">
          <button className="cta-button">
            Start Prediction <ArrowRight size={20} />
          </button>
        </Link>
      </div>

      <div style={{ display: 'flex', gap: '40px', marginTop: '60px', flexWrap: 'wrap', justifyContent: 'center' }}>
        {[
          { icon: <Shield size={32} color="var(--primary)" />, title: 'High Accuracy', text: 'Trained on high-quality Tox21 compounds.' },
          { icon: <Zap size={32} color="var(--secondary)" />, title: 'Real-time Inference', text: 'Get predictions in milliseconds.' },
          { icon: <Database size={32} color="var(--success)" />, title: 'Batch Processing', text: 'Upload CSVs for bulk predictions.' }
        ].map((feature, i) => (
          <div key={i} className="glass-panel" style={{ width: '250px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '15px' }}>
            <div style={{ background: 'rgba(255,255,255,0.05)', padding: '16px', borderRadius: '50%' }}>
              {feature.icon}
            </div>
            <h3 style={{ margin: 0, fontSize: '1.2rem' }}>{feature.title}</h3>
            <p style={{ margin: 0, fontSize: '0.9rem', color: '#a3b3cc' }}>{feature.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default LandingPage;
