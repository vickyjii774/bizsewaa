// src/scripts/reset-password.js
// Usage: node src/scripts/reset-password.js user@example.com [newPassword]

const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const pool = require('../config/db');

dotenv.config();

async function main() {
  const [, , email, newPassword] = process.argv;
  if (!email) {
    console.error('Usage: node src/scripts/reset-password.js user@example.com [newPassword]');
    process.exit(1);
  }

  try {
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    const user = rows[0];
    if (!user) {
      console.error(`No user found with email: ${email}`);
      process.exit(1);
    }

    // Determine password
    let password = newPassword;
    let generated = false;
    if (!password) {
      // generate secure temporary password (12 chars URL-safe)
      password = crypto.randomBytes(9).toString('base64').replace(/\+/g, 'A').replace(/\//g, 'B').slice(0, 12);
      generated = true;
    }

    const hash = await bcrypt.hash(password, 10);
    const [result] = await pool.query('UPDATE users SET password_hash = ? WHERE id = ?', [hash, user.id]);
    if (result.affectedRows === 0) {
      console.error('Failed to update password.');
      process.exit(1);
    }

    if (generated) {
      // Print the temporary password exactly once
      console.log('Temporary password (shown once):', password);
      console.log('Please change this password after logging in.');
    } else {
      console.log('Password updated successfully for', email);
    }
    process.exit(0);
  } catch (err) {
    console.error('Failed to reset password:', err);
    process.exit(1);
  }
}

main();
