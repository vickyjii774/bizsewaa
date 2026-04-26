// backend/src/controllers/officer.controller.js
const pool = require("../config/db");

async function getStats(req, res) {
  try {
    // 1. Global Pending applications
    const [pending] = await pool.query(
      "SELECT COUNT(*) as count FROM applications WHERE status = 'PENDING'"
    );

    // 2. Global Approved applications
    const [approved] = await pool.query(
      "SELECT COUNT(*) as count FROM applications WHERE status = 'APPROVED'"
    );

    // 3. Global Rejected applications
    const [rejected] = await pool.query(
      "SELECT COUNT(*) as count FROM applications WHERE status = 'REJECTED'"
    );

    res.json({
      pending: pending[0].count,
      approved: approved[0].count,
      rejected: rejected[0].count
    });
  } catch (err) {
    console.error("officer.getStats error:", err);
    res.status(500).json({ message: "Server error" });
  }
}

async function getAllApplications(req, res) {
  try {
    const [rows] = await pool.query(
      `SELECT a.*, b.business_name, u.name AS applicant_name 
       FROM applications a
       JOIN businesses b ON a.business_id = b.id
       JOIN users u ON a.applicant_user_id = u.id
       ORDER BY a.submitted_at DESC`
    );

    res.json(rows);
  } catch (err) {
    console.error("officer.getAllApplications error:", err);
    res.status(500).json({ message: "Server error" });
  }
}

module.exports = {
  getStats,
  getAllApplications
};
