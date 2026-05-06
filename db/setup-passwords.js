import { hashSync } from 'bcryptjs';

// Run this to setup initial passwords
// Usage: node db/setup-passwords.js

const adminPassword = 'admin123';
const hash = hashSync(adminPassword, 10);
console.log(`Admin password hash: ${hash}`);
console.log(`Username: 管理员, Password: admin123`);

// For the schema.sql default hash, replace with:
console.log(`\nRun in your D1 database:
UPDATE users SET password_hash = '${hash}' WHERE name = '管理员';`);
