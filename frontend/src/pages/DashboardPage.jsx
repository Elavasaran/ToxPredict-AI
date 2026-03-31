import { useEffect, useState } from 'react';
import axios from 'axios';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend
} from 'recharts';
import { ShieldAlert, ShieldCheck, Database } from 'lucide-react';
import React from 'react';

const API_URL = 'http://localhost:5000';

const DashboardPage = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await axios.get(`${API_URL}/stats`);
        setStats(res.data);
      } catch (err) {
        console.error('Failed to fetch stats', err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
      <div className="text-gradient">Loading Statistics...</div>
    </div>
  );

  if (!stats) return (
    <div style={{ textAlign: 'center', marginTop: '50px' }}>
      <p style={{ color: 'var(--danger)' }}>Failed to load dashboard data. Ensure backend is running.</p>
    </div>
  );

  const pieData = [
    { name: 'Toxic', value: stats.toxic_samples },
    { name: 'Non-Toxic', value: stats.non_toxic_samples },
  ];
  
  const COLORS = ['#ff4757', '#2ed573'];

  return (
    <div>
      <h2 style={{ marginBottom: '30px', borderBottom: '1px solid var(--glass-border)', paddingBottom: '10px' }}>
        Tox21 Dataset Overview
      </h2>

      <div className="stats-overview">
        <div className="glass-panel stat-item" style={{ flex: 1, margin: '0 10px' }}>
          <Database size={32} color="var(--primary)" style={{ margin: '0 auto 10px' }} />
          <h3>{stats.total_samples}</h3>
          <p>Total Compounds</p>
        </div>
        <div className="glass-panel stat-item" style={{ flex: 1, margin: '0 10px' }}>
          <ShieldAlert size={32} color="var(--danger)" style={{ margin: '0 auto 10px' }} />
          <h3 style={{ color: 'var(--danger)' }}>{stats.toxic_samples}</h3>
          <p>Toxic Profiles</p>
        </div>
        <div className="glass-panel stat-item" style={{ flex: 1, margin: '0 10px' }}>
          <ShieldCheck size={32} color="var(--success)" style={{ margin: '0 auto 10px' }} />
          <h3 style={{ color: 'var(--success)' }}>{stats.non_toxic_samples}</h3>
          <p>Safe Profiles</p>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="glass-panel">
          <h3>Toxicity Distribution</h3>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                  label
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(13, 17, 23, 0.9)', borderColor: 'var(--glass-border)', borderRadius: '8px' }}
                />
                <Legend verticalAlign="bottom" height={36}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-panel">
          <h3>Feature Importance (Random Forest)</h3>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.feature_importance} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <XAxis type="number" stroke="#a3b3cc" />
                <YAxis dataKey="feature" type="category" stroke="#a3b3cc" width={100} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(13, 17, 23, 0.9)', borderColor: 'var(--glass-border)', borderRadius: '8px' }}
                  cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                />
                <Bar dataKey="importance" fill="url(#colorUv)" radius={[0, 4, 4, 0]} />
                <defs>
                  <linearGradient id="colorUv" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="5%" stopColor="#00ffcc" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#00bfff" stopOpacity={0.8}/>
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
