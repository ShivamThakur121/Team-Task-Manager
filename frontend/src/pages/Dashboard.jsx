import React, { useEffect, useState, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { CheckCircle, Clock, AlertTriangle, Layers } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await axios.get(`${API_URL}/api/tasks/dashboard/stats`);
        setStats(res.data);
      } catch (err) {
        console.error('Error fetching stats', err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <div style={{ padding: '2rem' }}>Loading dashboard...</div>;

  const StatCard = ({ title, value, icon, color, bg }) => (
    <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
      <div style={{ background: bg, padding: '1rem', borderRadius: '12px', display: 'flex' }}>
        {React.cloneElement(icon, { color, size: 28 })}
      </div>
      <div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.25rem' }}>{title}</p>
        <h3 style={{ fontSize: '1.75rem', fontWeight: '700' }}>{value}</h3>
      </div>
    </div>
  );

  return (
    <div className="animate-fade-in" style={{ padding: '1rem' }}>
      <header style={{ marginBottom: '2.5rem' }}>
        <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Overview</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Welcome back, {user?.name}. Here's what's happening.</p>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
        <StatCard 
          title="Total Assigned Tasks" 
          value={stats?.myTasks || 0} 
          icon={<Layers />} 
          color="var(--accent-color)" 
          bg="rgba(99, 102, 241, 0.15)" 
        />
        <StatCard 
          title="Tasks Completed" 
          value={stats?.myTasksByStatus['Done'] || 0} 
          icon={<CheckCircle />} 
          color="var(--success-color)" 
          bg="rgba(16, 185, 129, 0.15)" 
        />
        <StatCard 
          title="In Progress" 
          value={stats?.myTasksByStatus['In Progress'] || 0} 
          icon={<Clock />} 
          color="var(--warning-color)" 
          bg="rgba(245, 158, 11, 0.15)" 
        />
        <StatCard 
          title="Overdue Tasks" 
          value={stats?.myOverdueTasks || 0} 
          icon={<AlertTriangle />} 
          color="var(--danger-color)" 
          bg="rgba(239, 68, 68, 0.15)" 
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <h3 style={{ marginBottom: '1.5rem', borderBottom: 'var(--glass-border)', paddingBottom: '1rem' }}>Team Engagement</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Projects Enrolled</span>
              <span style={{ fontWeight: '600', fontSize: '1.25rem' }}>{stats?.projectsCount || 0}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Total Team Tasks</span>
              <span style={{ fontWeight: '600', fontSize: '1.25rem' }}>{stats?.teamTotalTasks || 0}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
