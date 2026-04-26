import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { getOfficerStats, getAllApplications } from "../services/officerApi";

export default function OfficerDashboard() {
  const [allApps, setAllApps] = useState([]);
  const [stats, setStats] = useState({ pending: 0, approved: 0, rejected: 0 });
  const [loading, setLoading] = useState(true);
  const [flash, setFlash] = useState("");
  const [currentView, setCurrentView] = useState("ALL"); // ALL, PENDING, APPROVED, REJECTED
  const { state } = useLocation();

  useEffect(() => {
    fetchData();
    if (state && state.message) {
      setFlash(state.message);
      setTimeout(() => setFlash(""), 3000);
    }
  }, [state]);

  const fetchData = async () => {
    try {
      const [statData, listData] = await Promise.all([
        getOfficerStats(),
        getAllApplications()
      ]);
      setStats(statData);
      setAllApps(listData);
    } catch (err) {
      console.error("Failed to fetch officer dashboard data:", err);
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ title, value, label, color, type, active }) => (
    <div 
      className={`card quick-card ${active ? 'active-filter' : ''}`} 
      style={{ 
        borderLeft: `6px solid ${color}`,
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        transform: active ? 'translateY(-5px)' : 'none',
        boxShadow: active ? '0 10px 20px rgba(0,0,0,0.1)' : 'none',
        backgroundColor: active ? 'var(--card-bg-alt)' : ''
      }}
      onClick={() => setCurrentView(currentView === type ? "ALL" : type)}
    >
      <h3 style={{ color: color }}>{title}</h3>
      <p className="stat-value">{loading ? "..." : value}</p>
      <p className="stat-label">{label}</p>
      {active && (
        <div style={{ 
          position: 'absolute', 
          top: '10px', 
          right: '10px', 
          fontSize: '0.8rem',
          color: color,
          fontWeight: 'bold'
        }}>
          FILTER ACTIVE
        </div>
      )}
    </div>
  );

  const AppTable = ({ list, title, emptyMsg = "No records found." }) => (
    <div className="card" style={{ marginTop: '1.5rem', animation: 'fadeIn 0.5s ease' }}>
      <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2>{title} ({list.length})</h2>
          <p className="text-muted" style={{ fontSize: '0.9rem' }}>Reviewing system-wide records</p>
        </div>
        {currentView !== "ALL" && (
          <button className="btn btn-link btn-sm" onClick={() => setCurrentView("ALL")}>
            Show All
          </button>
        )}
      </div>
      {list.length === 0 ? (
        <p className="text-muted" style={{ padding: '1.5rem' }}>{emptyMsg}</p>
      ) : (
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Business Name</th>
                <th>Type</th>
                <th>Submitted By</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {list.map((app) => (
                <tr key={app.id}>
                  <td>{app.id}</td>
                  <td>{app.business_name}</td>
                  <td>{app.type}</td>
                  <td>{app.applicant_name}</td>
                  <td>
                    <span className={`badge ${
                      app.status === 'APPROVED' ? 'badge-success' : 
                      app.status === 'REJECTED' ? 'badge-danger' : 
                      'badge-warning'
                    }`}>
                      {app.status}
                    </span>
                  </td>
                  <td>
                    <Link to={`/officer/applications/${app.id}`} className="btn btn-link">
                      {app.status === 'PENDING' ? 'Process' : 'View Details'}
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );

  // Filter based on view
  const filteredApps = currentView === "ALL" 
    ? allApps 
    : allApps.filter(app => app.status === currentView);

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Officer Dashboard</h1>
          <p className="page-subtitle">Welcome back! You have full access to view and process all applications.</p>
        </div>
        {currentView !== "ALL" && (
          <span className="badge badge-info animate-pulse">
            Viewing: {currentView}
          </span>
        )}
      </div>

      {flash && <div className="alert alert-success">{flash}</div>}

      <div className="card-grid">
        <StatCard 
          title="Pending Queue" 
          value={stats.pending} 
          label="Awaiting action" 
          color="var(--warning)" 
          type="PENDING"
          active={currentView === "PENDING"}
        />
        <StatCard 
          title="Approved (Total)" 
          value={stats.approved} 
          label="System-wide approvals" 
          color="var(--success)" 
          type="APPROVED"
          active={currentView === "APPROVED"}
        />
        <StatCard 
          title="Rejected (Total)" 
          value={stats.rejected} 
          label="System-wide rejections" 
          color="var(--danger)" 
          type="REJECTED"
          active={currentView === "REJECTED"}
        />
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <div className="loader"></div>
          <p style={{ marginTop: '1rem' }}>Loading application data...</p>
        </div>
      ) : (
        <div className="dashboard-content">
          <AppTable 
            list={filteredApps} 
            title={currentView === "ALL" ? "All Modern Applications" : `${currentView} Applications`} 
            emptyMsg={currentView === "PENDING" ? "No applications are currently pending review." : "No applications found for this status."}
          />
        </div>
      )}
    </div>
  );
}
