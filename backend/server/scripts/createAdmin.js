import bcrypt from 'bcryptjs';
import { connectDB } from '../config/db.js';
import { env } from '../config/env.js';
import User from '../models/User.js';

if (env.nodeEnv === 'production') {
  console.error('Admin bootstrap is disabled in production.');
  process.exit(1);
}

const ask = (question, hidden = false) => new Promise((resolve) => {
  const input = process.stdin;
  const output = process.stdout;
  output.write(question);

  if (!hidden) {
    input.once('data', (data) => resolve(String(data).trim()));
    return;
  }

  const onData = (data) => {
    const value = String(data);
    if (value.includes('\n') || value.includes('\r')) {
      input.setRawMode(false);
      input.removeListener('data', onData);
      output.write('\n');
      resolve(value.trim());
    }
  };

  input.setRawMode(true);
  input.resume();
  input.on('data', onData);
});

const run = async () => {
  if (!(await connectDB())) process.exit(1);

  const name = await ask('Admin name: ');
  const email = (await ask('Admin email: ')).toLowerCase();
  const password = await ask('Admin password: ', true);

  if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(password)) {
    console.error('Use a valid name, email, and password with 8+ characters, uppercase, lowercase, and a number.');
    process.exitCode = 1;
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const existing = await User.findOne({ email });
  if (existing) {
    existing.name = name;
    existing.password = passwordHash;
    existing.role = 'admin';
    existing.isEmailVerified = true;
    await existing.save();
    console.log('Existing account promoted to admin.');
  } else {
    await User.create({ name, email, password: passwordHash, role: 'admin', isEmailVerified: true });
    console.log('Development admin account created.');
  }
};

try {
  await run();
} finally {
  process.exit();
}
