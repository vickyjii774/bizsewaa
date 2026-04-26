const pool = require("../config/db");
const User = require("../models/user.model");
const Business = require("../models/business.model");
const bcrypt = require("bcryptjs");

// GET /api/admin/stats
async function getStats(req, res) {
  try {
    const [userRows] = await pool.query("SELECT COUNT(*) as count FROM users");
    const [bizRows] = await pool.query("SELECT COUNT(*) as count FROM businesses WHERE status = 'ACTIVE'");
    const [rejRows] = await pool.query("SELECT COUNT(*) as count FROM businesses WHERE status = 'REJECTED'");
    const [pendingRows] = await pool.query("SELECT COUNT(*) as count FROM applications WHERE status = 'PENDING'");

    res.json({
      totalUsers: userRows[0].count,
      activeBusinesses: bizRows[0].count,
      rejectedBusinesses: rejRows[0].count,
      pendingApprovals: pendingRows[0].count,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
}

// GET /api/admin/users
async function getAllUsers(req, res) {
  try {
    const users = await User.findAllUsers();
    res.json(users);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
}

// POST /api/admin/users
async function createUser(req, res) {
  try {
    const { name, email, password, role } = req.body;
    
    // Check if user exists
    const existing = await User.findUserByEmail(email);
    if (existing) {
      return res.status(400).json({ message: "User already exists" });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const newUser = await User.createUser({
      name,
      email,
      passwordHash,
      role: role || "OFFICER"
    });

    res.status(201).json({ message: "User created successfully", user: newUser });
  } catch (err) {
    console.error("admin.createUser error:", err);
    res.status(500).json({ message: "Server error" });
  }
}

// DELETE /api/admin/users/:id
async function deleteUser(req, res) {
  try {
    await User.deleteUser(req.params.id);
    res.json({ message: "User deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
}

// GET /api/admin/businesses
async function getAllBusinesses(req, res) {
  try {
    const businesses = await Business.findAllBusinesses();
    res.json(businesses);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
}

// DELETE /api/admin/businesses/:id
async function deleteBusiness(req, res) {
  try {
    await Business.deleteBusiness(req.params.id);
    res.json({ message: "Business deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
}

// GET /api/admin/applications
async function getAllApplications(req, res) {
  try {
    const [rows] = await pool.query(`
      SELECT a.*, b.business_name, u.name as applicant_name
      FROM applications a
      JOIN businesses b ON a.business_id = b.id
      JOIN users u ON a.applicant_user_id = u.id
      ORDER BY a.submitted_at DESC
    `);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
}

module.exports = {
  getStats,
  getAllUsers,
  createUser,
  deleteUser,
  getAllBusinesses,
  deleteBusiness,
  getAllApplications,
};
