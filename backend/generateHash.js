import bcrypt from 'bcrypt';

async function generateHash() {
  const password = 'YourStrongPassword!'; // your desired password
  const hash = await bcrypt.hash(password, 10);
  console.log('Generated Hash:', hash);
}

generateHash();

