import mysql from 'mysql2/promise';
import bcrypt from 'bcrypt';
import dotenv from 'dotenv';

dotenv.config();

const ADMIN_EMAIL = 'bikashkattel7@gmail.com';
const NEW_PASSWORD = 'YourStrongPassword!'; // <-- set your desired password here

async function updateAdminPassword() {
  try {
    // Generate bcrypt hash
    const hash = await bcrypt.hash(NEW_PASSWORD, 10);

    // Connect to MySQL
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME
    });

    // Update password
    const [result] = await connection.execute(
      'UPDATE users SET password_hash = ? WHERE email = ?',
      [hash, ADMIN_EMAIL]
    );

    if (result.affectedRows === 0) {
      console.log('No user found with that email.');
    } else {
      console.log(`Password updated successfully for ${ADMIN_EMAIL}`);
    }

    await connection.end();
  } catch (error) {
    console.error('Error updating password:', error);
  }
}

updateAdminPassword();
