import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import test from 'node:test';

import { connectDB } from '../config/db.js';

test('shares a single in-flight MongoDB connection attempt', async (t) => {
  let connectCalls = 0;
  t.mock.method(mongoose, 'connect', async () => {
    connectCalls += 1;
    await new Promise((resolve) => setTimeout(resolve, 10));
    return mongoose;
  });

  const results = await Promise.all([connectDB(), connectDB()]);

  assert.deepEqual(results, [true, true]);
  assert.equal(connectCalls, 1);
});
