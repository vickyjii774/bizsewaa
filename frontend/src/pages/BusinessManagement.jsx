import React, { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { getAllBusinesses, deleteBusiness } from "../services/adminApi";

export default function BusinessManagement() {
  const [businesses, setBusinesses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");
  const [searchParams] = useSearchParams();
  const statusFilter = searchParams.get("status");

  useEffect(() => {
    fetchBusinesses();
  }, []);

  const fetchBusinesses = async () => {
    try {
      const data = await getAllBusinesses();
      setBusinesses(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this business record?")) return;
    try {
      await deleteBusiness(id);
      setMsg("Business deleted successfully");
      fetchBusinesses();
    } catch (err) {
      console.error(err);
    }
  };

  const activeBusinesses = businesses.filter((b) => b.status === "ACTIVE");
  const pendingBusinesses = businesses.filter((b) => b.status === "PENDING");
  const rejectedBusinesses = businesses.filter((b) => b.status === "REJECTED");

  const BusinessTable = ({ list, title, badgeClass, showExpiry, accentColor }) => (
    <div className="card" style={{ marginBottom: "2rem", borderLeft: `5px solid ${accentColor}` }}>
      <div className="card-header" style={{ borderBottom: `1px solid ${accentColor}33` }}>
        <h2 style={{ color: accentColor }}>{title} ({list.length})</h2>
      </div>
      {list.length === 0 ? (
        <div style={{ padding: '1rem' }}>
          <p className="text-muted">No {title.toLowerCase()} found.</p>
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>Reg No</th>
                <th>Name</th>
                <th>Type</th>
                <th>Owner</th>
                <th>Status</th>
                {showExpiry && <th>Expiry</th>}
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {list.map((b) => (
                <tr key={b.id}>
                  <td>{b.registration_no}</td>
                  <td>{b.business_name}</td>
                  <td>{b.business_type}</td>
                  <td>{b.owner_name}</td>
                  <td>
                    <span className={`badge ${badgeClass}`}>
                      {b.status}
                    </span>
                  </td>
                  {showExpiry && <td>{b.expiry_date ? new Date(b.expiry_date).toLocaleDateString() : "—"}</td>}
                  <td>
                    <button className="btn btn-outline btn-sm" onClick={() => handleDelete(b.id)} style={{ color: 'var(--danger)' }}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );

  return (
    <div className="page">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1>Business Management</h1>
          {statusFilter && <p className="text-muted">Filtering by: <strong>{statusFilter}</strong></p>}
        </div>
        {statusFilter && (
          <Link to="/admin/businesses" className="btn btn-primary btn-sm">
            Show All Businesses
          </Link>
        )}
      </div>

      {msg && <div className="alert alert-success">{msg}</div>}

      {loading ? (
        <p>Loading...</p>
      ) : (
        <>
          {(!statusFilter || statusFilter === "ACTIVE") && (
            <BusinessTable 
              list={activeBusinesses} 
              title="Active Businesses" 
              badgeClass="badge-success" 
              showExpiry={true}
              accentColor="var(--success)"
            />
          )}
          {(!statusFilter || statusFilter === "PENDING") && (
            <BusinessTable 
              list={pendingBusinesses} 
              title="Pending Registrations" 
              badgeClass="badge-warning" 
              showExpiry={false}
              accentColor="var(--warning)"
            />
          )}
          {(!statusFilter || statusFilter === "REJECTED") && (
            <BusinessTable 
              list={rejectedBusinesses} 
              title="Rejected Businesses" 
              badgeClass="badge-danger" 
              showExpiry={false}
              accentColor="var(--danger)"
            />
          )}
        </>
      )}
    </div>
  );
}
