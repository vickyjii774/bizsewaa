// backend/src/scripts/seed-data.js
const pool = require("../config/db");
const bcrypt = require("bcryptjs");
require("dotenv").config();

async function seed() {
  console.log("Starting data seeding...");
  const passwordHash = await bcrypt.hash("password123", 10);

  try {
    // 1. Create 20 Citizens
    console.log("Seeding users...");
    const citizenNames = [
      "Aarav", "Aditi", "Arjun", "Ananya", "Ishaan", "Kavya", "Krishna", "Meera", 
      "Pranav", "Riya", "Sahil", "Sanya", "Varun", "Zoya", "Vihaan", "Kiara",
      "Kabir", "Myra", "Reyansh", "Shanaya"
    ];

    const userIds = [];
    for (const name of citizenNames) {
      const email = `${name.toLowerCase()}@example.com`;
      const [result] = await pool.query(
        "INSERT IGNORE INTO users (name, email, password_hash, role) VALUES (?, ?, ?, 'CITIZEN')",
        [name, email, passwordHash]
      );
      if (result.insertId) {
        userIds.push(result.insertId);
      }
    }

    // 2. Create 100 Businesses with mixed statuses
    console.log("Seeding businesses and applications...");
    const bizTypes = ["RETAIL", "TECH", "CONSULTING", "MANUFACTURING", "HOSPITALITY"];
    const locations = ["Kathmandu", "Lalitpur", "Bhaktapur", "Pokhara", "Chitwan"];

    for (let i = 1; i <= 100; i++) {
       const ownerId = userIds[Math.floor(Math.random() * userIds.length)];
       const bizName = `Business ${i} - ${bizTypes[i % 5]}`;
       const regNo = `REG-${1000 + i}`;
       const status = i % 10 === 0 ? 'REJECTED' : (i % 3 === 0 ? 'PENDING' : 'ACTIVE');
       
       // Insert business
       const [bizResult] = await pool.query(
         `INSERT INTO businesses (owner_user_id, registration_no, business_name, business_type, address, status, registration_date, expiry_date) 
          VALUES (?, ?, ?, ?, ?, ?, NOW(), ?)`,
         [
           ownerId, 
           regNo, 
           bizName, 
           bizTypes[i % 5], 
           `${locations[i % 5]} Ward ${i % 10 + 1}`, 
           status,
           status === 'ACTIVE' ? new Date(Date.now() + 365 * 24 * 60 * 60 * 1000) : null
         ]
       );

       const businessId = bizResult.insertId;

       // Insert application
       const appStatus = status === 'PENDING' ? 'PENDING' : (status === 'ACTIVE' ? 'APPROVED' : 'REJECTED');
       await pool.query(
         `INSERT INTO applications (business_id, applicant_user_id, type, status, submitted_at, decided_at, officer_id, officer_remarks) 
          VALUES (?, ?, 'NEW_REG', ?, NOW(), ?, ?, ?)`,
         [
           businessId, 
           ownerId, 
           appStatus,
           appStatus !== 'PENDING' ? new Date() : null,
           appStatus !== 'PENDING' ? 1 : null, // Assuming first user is admin/officer
           appStatus === 'REJECTED' ? "Missing required documents/Invalid address" : (appStatus === 'APPROVED' ? "Approved by seed script" : null)
         ]
       );
    }

    console.log("Seeding completed successfully!");
    process.exit(0);
  } catch (err) {
    console.error("Seeding failed:", err);
    process.exit(1);
  }
}

seed();
