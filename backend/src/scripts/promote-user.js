// src/scripts/promote-user.js
// Usage: node src/scripts/promote-user.js user@example.com

const dotenv = require('dotenv');
const User = require('../models/user.model');
const pool = require('../config/db');

dotenv.config();

async function main() {
  const [, , email] = process.argv;
  if (!email) {
    console.error('Usage: node src/scripts/promote-user.js user@example.com');
    process.exit(1);
  }

  try {
    const user = await User.findUserByEmail(email);
    if (!user) {
      console.log(`No user found with email: ${email}`);
      process.exit(0);
    }

    if (user.role === 'ADMIN') {
      console.log('User is already an ADMIN:', { id: user.id, email: user.email });
      process.exit(0);
    }

    await pool.query('UPDATE users SET role = ? WHERE id = ?', ['ADMIN', user.id]);
    console.log('User promoted to ADMIN:', { id: user.id, email: user.email });
    process.exit(0);
  } catch (err) {
    console.error('Failed to promote user:', err);
    process.exit(1);
  }
}

main();