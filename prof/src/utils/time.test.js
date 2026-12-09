import test from 'node:test';
import assert from 'node:assert/strict';
import { formatDateTime } from './time.js';

test('Today 3:03 PM renders in local time', () => {
  const timestamp = new Date(2026, 10, 23, 15, 3, 22);
  const now = new Date(2026, 10, 23, 15, 18, 0);

  assert.equal(formatDateTime(timestamp.toISOString(), now), 'Today, 3:03 PM');
});
