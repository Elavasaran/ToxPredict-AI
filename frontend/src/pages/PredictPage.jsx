import { useState, useRef } from 'react';
import axios from 'axios';
import { UploadCloud, FileText, Loader2, Download } from 'lucide-react';
import { motion } from 'framer-motion';
import React from 'react';

const API_URL = 'http://localhost:5000';

const PredictPage = () => {
  const [formData, setFormData] = useState({
    MolecularWeight: '',
    LogP: '',
    NumHDonors: '',
    NumHAcceptors: '',
    TPSA: ''
  });

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [batchResults, setBatchResults] = useState(null);
  
  const fileInputRef = useRef(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);
    setBatchResults(null);
    
    try {
      const res = await axios.post(`${API_URL}/predict`, formData);
      setResult(res.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to predict toxicity.');
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    setLoading(true);
    setError(null);
    setResult(null);
    setBatchResults(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await axios.post(`${API_URL}/predict`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      setBatchResults(res.data.batch_results);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to process CSV file.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };
  
  const downloadBatchResults = () => {
    if (!batchResults) return;
    
    let csvContent = "data:text/csv;charset=utf-8,ID,Prediction,Confidence_Percent\n";
    batchResults.forEach(row => {
      csvContent += `${row.id},${row.prediction},${row.confidence}\n`;
    });
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "toxicity_predictions.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="predict-container">
      <div style={{ textAlign: 'center', marginBottom: '20px' }}>
        <h2>Toxicity Assesment Engine</h2>
        <p style={{ color: '#a3b3cc' }}>Input molecular descriptors or upload a CSV for batch processing</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '30px' }}>
        {/* Single Prediction Form */}
        <div className="glass-panel" style={{ padding: '30px' }}>
          <h3 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <FileText size={20} color="var(--primary)" /> Single Prediction
          </h3>
          <form onSubmit={handleSubmit}>
            {Object.keys(formData).map(key => (
              <div key={key} className="form-group">
                <label>{key}</label>
                <input
                  type="number"
                  step="any"
                  name={key}
                  value={formData[key]}
                  onChange={handleChange}
                  className="form-input"
                  required
                  placeholder={`Enter ${key}`}
                />
              </div>
            ))}
            <button 
              type="submit" 
              className="cta-button" 
              style={{ width: '100%', justifyContent: 'center', marginTop: '20px' }}
              disabled={loading}
            >
              {loading ? <Loader2 className="animate-spin" /> : 'Run Prediction'}
            </button>
          </form>
        </div>

        {/* Batch Prediction & Results */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
          <div className="glass-panel upload-section" onClick={() => fileInputRef.current?.click()}>
            <UploadCloud size={48} color="var(--primary)" style={{ margin: '0 auto 15px' }} />
            <h3>Upload CSV</h3>
            <p style={{ color: '#a3b3cc', fontSize: '0.9rem' }}>Upload Tox21 formatted dataset</p>
            <input 
              type="file" 
              accept=".csv" 
              style={{ display: 'none' }} 
              ref={fileInputRef}
              onChange={handleFileUpload} 
            />
          </div>

          {error && (
            <div className="glass-panel" style={{ background: 'rgba(255, 71, 87, 0.1)', borderColor: 'var(--danger)' }}>
              <p style={{ color: 'var(--danger)', margin: 0, fontWeight: 500 }}>Error: {error}</p>
            </div>
          )}

          {result && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-panel result-card"
            >
              <h3 style={{ margin: 0, color: '#a3b3cc' }}>Prediction Result</h3>
              <div className={result.prediction === 'Toxic' ? 'result-toxic' : 'result-safe'}>
                {result.prediction}
              </div>
              <div style={{ marginTop: '10px', fontSize: '1.2rem' }}>
                Confidence: <span style={{ fontWeight: 600 }}>{result.confidence_percent.toFixed(2)}%</span>
              </div>
            </motion.div>
          )}

          {batchResults && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-panel"
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h3 style={{ margin: 0 }}>Batch Results</h3>
                <button onClick={downloadBatchResults} className="cta-button" style={{ padding: '8px 16px', fontSize: '0.9rem' }}>
                  <Download size={16} /> Export
                </button>
              </div>
              <div className="batch-results">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Prediction</th>
                      <th>Confidence</th>
                    </tr>
                  </thead>
                  <tbody>
                    {batchResults.slice(0, 10).map((row, i) => (
                      <tr key={i}>
                        <td>{row.id}</td>
                        <td style={{ color: row.prediction === 'Toxic' ? 'var(--danger)' : 'var(--success)', fontWeight: 600 }}>
                          {row.prediction}
                        </td>
                        <td>{row.confidence.toFixed(2)}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {batchResults.length > 10 && (
                <p style={{ textAlign: 'center', color: '#a3b3cc', fontSize: '0.8rem', marginTop: '10px' }}>
                  Showing first 10 results. Export to see all {batchResults.length}.
                </p>
              )}
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PredictPage;
