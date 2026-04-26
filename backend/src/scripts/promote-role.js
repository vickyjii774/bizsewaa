// src/scripts/promote-role.js
// Usage: node src/scripts/promote-role.js user@example.com ROLE

const dotenv = require('dotenv');
const User = require('../models/user.model');
const pool = require('../config/db');

dotenv.config();

const [, , email, role] = process.argv;

if (!email || !role) {
  console.error('Usage: node src/scripts/promote-role.js user@example.com ROLE');
  process.exit(1);
}

const ALLOWED_ROLES = ['CITIZEN', 'OFFICER', 'ADMIN'];
if (!ALLOWED_ROLES.includes(role)) {
  console.error(`Role must be one of: ${ALLOWED_ROLES.join(', ')}`);
  process.exit(1);
}

async function main() {
  try {
    const user = await User.findUserByEmail(email);
    if (!user) {
      console.log(`No user found with email: ${email}`);
      process.exit(0);
    }

    if (user.role === role) {
      console.log(`User already has role ${role}:`, { id: user.id, email: user.email });
      process.exit(0);
    }

    await pool.query('UPDATE users SET role = ? WHERE id = ?', [role, user.id]);
    console.log(`User role updated to ${role}:`, { id: user.id, email: user.email });
    process.exit(0);
  } catch (err) {
    console.error('Failed to update user role:', err);
    process.exit(1);
  }
}

main();
