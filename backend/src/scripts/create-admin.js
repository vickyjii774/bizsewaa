// src/scripts/create-admin.js
// Usage: node src/scripts/create-admin.js "Admin Name" admin@example.com password

const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const User = require('../models/user.model');

dotenv.config();

async function main() {
  const [, , name, email, password] = process.argv;

  if (!name || !email || !password) {
    console.error('Usage: node src/scripts/create-admin.js "Admin Name" admin@example.com password');
    process.exit(1);
  }

  try {
    const existing = await User.findUserByEmail(email);
    if (existing) {
      console.error('A user with that email already exists.');
      process.exit(1);
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.createUser({ name, email, passwordHash, role: 'ADMIN' });

    console.log('Admin user created successfully:');
    console.log({ id: user.id, name: user.name, email: user.email, role: user.role });
    process.exit(0);
  } catch (err) {
    console.error('Failed to create admin:', err);
    process.exit(1);
  }
}

main();
