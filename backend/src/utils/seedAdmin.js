// src/utils/seedAdmin.js
// Creates or updates an admin user on server start when ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD env vars are provided.

const bcrypt = require('bcryptjs');
const User = require('../models/user.model');

async function seedAdminFromEnv() {
  const name = process.env.ADMIN_NAME;
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  // If no email/name/password provided, do nothing
  if (!email) return;

  try {
    const existing = await User.findUserByEmail(email);

    if (existing) {
      // Promote if not admin
      if (existing.role !== 'ADMIN') {
        await User.promoteToAdmin(existing.id);
        console.log('Promoted existing user to ADMIN:', email);
      }

      // Update name if provided and different
      if (name && name !== existing.name) {
        await User.updateName(existing.id, name);
        console.log('Updated admin name:', email);
      }

      // Update password if provided and different
      if (password) {
        const match = await bcrypt.compare(password, existing.password_hash);
        if (!match) {
          const passwordHash = await bcrypt.hash(password, 10);
          await User.updatePassword(existing.id, passwordHash);
          console.log('Updated admin password for:', email);
        } else {
          console.log('Admin password already matches env value (no change).');
        }
      }

      return;
    }

    // No existing user — require name and password to create
    if (!name || !password) {
      console.log('ADMIN_NAME and ADMIN_PASSWORD are required to create a new admin.');
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.createUser({ name, email, passwordHash, role: 'ADMIN' });
    console.log('Seeded admin user:', { id: user.id, email: user.email });
  } catch (err) {
    console.error('Failed to seed admin user:', err);
  }
}

module.exports = { seedAdminFromEnv };
