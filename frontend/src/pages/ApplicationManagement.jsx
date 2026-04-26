import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { getAllApplications } from "../services/adminApi";

export default function ApplicationManagement() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParams] = useSearchParams();
  const statusFilter = searchParams.get("status");

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      const data = await getAllApplications();
      setApplications(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredApps = statusFilter 
    ? applications.filter(app => app.status === statusFilter)
    : applications;

  return (
    <div className="page">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1>Application Management {statusFilter ? `(${statusFilter})` : "(All)"}</h1>
          {statusFilter && <p className="text-muted">Currently showing only pending items needing your approval.</p>}
        </div>
        {statusFilter && (
          <Link to="/admin/applications" className="btn btn-primary btn-sm">
            Show All Applications
          </Link>
        )}
      </div>

      <div className="card">
        {loading ? (
          <p>Loading...</p>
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
                  <th>Submitted At</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredApps.map((app) => (
                  <tr key={app.id}>
                    <td>{app.id}</td>
                    <td>{app.business_name}</td>
                    <td>{app.type}</td>
                    <td>{app.applicant_name}</td>
                    <td>
                      <span className={`badge ${
                        app.status === "APPROVED" ? "badge-success" : 
                        app.status === "REJECTED" ? "badge-danger" : "badge-warning"
                      }`}>
                        {app.status}
                      </span>
                    </td>
                    <td>{new Date(app.submitted_at).toLocaleDateString()}</td>
                    <td>
                      <Link to={`/officer/applications/${app.id}`} className="btn btn-link">
                        Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredApps.length === 0 && (
              <p className="text-muted" style={{ padding: '1rem', textAlign: 'center' }}>
                No applications found matching the current filter.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
