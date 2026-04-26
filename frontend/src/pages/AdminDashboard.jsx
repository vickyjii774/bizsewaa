// src/pages/AdminDashboard.jsx
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getAdminStats, getAllBusinesses } from "../services/adminApi";

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeBusinesses: 0,
    rejectedBusinesses: 0,
    pendingApprovals: 0,
  });
  const [businesses, setBusinesses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsData, bizData] = await Promise.all([
          getAdminStats(),
          getAllBusinesses()
        ]);
        setStats(statsData);
        setBusinesses(bizData);
      } catch (err) {
        console.error("Failed to fetch admin data:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const activeList = businesses.filter(b => b.status === 'ACTIVE');
  const rejectedList = businesses.filter(b => b.status === 'REJECTED');

  const CompactTable = ({ list, title, color }) => (
    <div className="card" style={{ marginTop: '1.5rem', borderTop: `4px solid ${color}` }}>
      <h3 style={{ color: color, marginBottom: '1rem' }}>{title} ({list.length})</h3>
      {list.length === 0 ? (
        <p className="text-muted">No records found.</p>
      ) : (
        <div className="table-wrapper">
          <table className="table no-margin">
            <thead>
              <tr>
                <th>Reg No</th>
                <th>Business Name</th>
                <th>Owner</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {list.slice(0, 5).map(b => (
                <tr key={b.id}>
                  <td>{b.registration_no}</td>
                  <td>{b.business_name}</td>
                  <td>{b.owner_name}</td>
                  <td>
                    <span className={`badge ${b.status === 'ACTIVE' ? 'badge-success' : 'badge-danger'}`}>
                      {b.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {list.length > 5 && (
            <div style={{ marginTop: '1rem', textAlign: 'right' }}>
              <Link to={`/admin/businesses?status=${list[0].status}`} className="btn btn-link btn-sm">View All →</Link>
            </div>
          )}
        </div>
      )}
    </div>
  );

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Admin Dashboard</h1>
          <p className="page-subtitle">
            Overview of system activity, user roles, and configuration.
          </p>
        </div>
      </div>

      <div className="card-grid">
        <Link to="/admin/users" className="card quick-card">
          <h3>Total Users</h3>
          <p className="stat-value">{loading ? "..." : stats.totalUsers}</p>
          <p className="stat-label">System-wide users</p>
        </Link>

        <Link to="/admin/businesses?status=ACTIVE" className="card quick-card" style={{ borderBottom: '4px solid var(--success)' }}>
          <h3 style={{ color: 'var(--success)' }}>Active Businesses</h3>
          <p className="stat-value">{loading ? "..." : stats.activeBusinesses}</p>
          <p className="stat-label">Currently active</p>
        </Link>

        <Link to="/admin/businesses?status=REJECTED" className="card quick-card" style={{ borderBottom: '4px solid var(--danger)' }}>
          <h3 style={{ color: 'var(--danger)' }}>Rejected Businesses</h3>
          <p className="stat-value">{loading ? "..." : stats.rejectedBusinesses}</p>
          <p className="stat-label">Applications rejected</p>
        </Link>

        <Link to="/admin/applications?status=PENDING" className="card quick-card">
          <h3>Pending Approvals</h3>
          <p className="stat-value">{loading ? "..." : stats.pendingApprovals}</p>
          <p className="stat-label">Waiting for action</p>
        </Link>
      </div>

      <div className="grid-2">
        <CompactTable 
          list={activeList} 
          title="Recent Active Businesses" 
          color="var(--success)" 
        />
        <CompactTable 
          list={rejectedList} 
          title="Recent Rejected Businesses" 
          color="var(--danger)" 
        />
      </div>

      <div className="card" style={{ marginTop: '2rem' }}>
        <h2>Admin Functions</h2>
        <ul className="list">
          <li>
            <Link to="/admin/users">Manage System Users</Link>
          </li>
          <li>
            <Link to="/admin/businesses">Monitor Business Registrations</Link>
          </li>
          <li>
            <Link to="/admin/applications">Review All Applications</Link>
          </li>
        </ul>
      </div>
    </div>
  );
}
