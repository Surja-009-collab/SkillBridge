import assert from 'node:assert/strict';
import test from 'node:test';

import { isStrongPassword, normalizeEmail, sanitizeUser } from '../utils/authUtils.js';

test('normalizeEmail trims and lowercases email addresses', () => {
  assert.equal(normalizeEmail('  John@Example.com  '), 'john@example.com');
});

test('strong password accepts 8+ chars with upper/lowercase and number', () => {
  assert.equal(isStrongPassword('SecurePass1'), true);
  assert.equal(isStrongPassword('weak'), false);
});

test('sanitizeUser strips password fields while preserving role metadata', () => {
  const user = {
    _id: 'abc123',
    name: 'Jane Doe',
    email: 'jane@example.com',
    role: 'author',
    password: 'secret',
    profileImage: 'avatar.png'
  };

  const sanitized = sanitizeUser(user);
  assert.deepEqual(sanitized, {
    id: 'abc123',
    _id: 'abc123',
    name: 'Jane Doe',
    email: 'jane@example.com',
    role: 'author',
    profileImage: 'avatar.png'
  });
});
