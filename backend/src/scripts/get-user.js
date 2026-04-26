// src/scripts/get-user.js
// Usage: node src/scripts/get-user.js admin@example.com

const dotenv = require('dotenv');
const User = require('../models/user.model');

dotenv.config();

async function main() {
  const [, , email] = process.argv;
  if (!email) {
    console.error('Usage: node src/scripts/get-user.js email');
    process.exit(1);
  }

  try {
    const user = await User.findUserByEmail(email);
    if (!user) {
      console.log(`No user found with email: ${email}`);
      process.exit(0);
    }

    console.log('User found:');
    console.log({ id: user.id, name: user.name, email: user.email, role: user.role });
    process.exit(0);
  } catch (err) {
    console.error('Failed to query user:', err);
    process.exit(1);
  }
}

main();