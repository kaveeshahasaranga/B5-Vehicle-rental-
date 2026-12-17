import test from 'node:test';
import assert from 'node:assert/strict';
import { seed } from '../src/rentora/seed.js';
import {
  account,
  reviewReady,
  documentTotals,
  inboxFor,
  notificationHistory,
  followingDay,
  validPhone,
  scheduledInbox,
  allowed,
  credentials,
  eligibility,
  verification,
  validateFiles,
  csv,
} from '../src/rentora/model.js';

const [admin, staff, customer, inactive] = seed.users;
test('administrative routes require an active administrator', () => {
  assert.equal(allowed(seed, admin, 'Access'), true);
  for (const actor of [null, inactive, customer, staff])
    assert.equal(allowed(seed, actor, 'Access'), false);
  assert.equal(allowed(seed, inactive, 'Workspace'), false);
  assert.equal(allowed(seed, customer, 'Personal'), true);
  assert.equal(allowed(seed, customer, 'Fleet', 'Manage'), false);
  assert.equal(allowed(seed, staff, 'Documents', 'Verify'), true);
  assert.equal(allowed(seed, staff, 'Customers', 'Restrict'), false);
});
test('permission edits restrict existing accounts', () => {
  const db = {
    roles: [
      {
        name: 'Staff',
        permissions: { Customers: ['View'], Documents: ['Verify'] },
      },
    ],
  };
  assert.equal(allowed(db, staff, 'Customers'), true);
  assert.equal(allowed(db, staff, 'Customers', 'Edit'), false);
  assert.equal(allowed(db, staff, 'Documents', 'Verify'), false);
});
test('customer numbers are distinct from account numbers', () => {
  const newUser = account(seed, { role: 'Customer' });
  assert.ok(newUser.cid);
  assert.ok(
    !seed.users.some((u) => u.id === newUser.id || u.cid === newUser.cid),
  );
  assert.equal(account(seed, { role: 'Staff' }).cid, undefined);
});
test('eligibility follows age, verification, expiry and restriction policies', () => {
  const decision = (patch, policy = {}) =>
    eligibility(
      { ...customer, ...patch },
      { ...seed.policy, ...policy },
      new Date(2026, 11, 18),
    );
  assert.equal(
    decision({ dob: '2005-12-18', expiry: '2027-06-18' }),
    'Eligible to rent',
  );
  assert.equal(decision({ dob: '2005-12-19' }), 'Below minimum age');
  assert.equal(decision({ expiry: '2027-06-17' }), 'Renew license');
  assert.equal(decision({ expiry: '2026-12-17' }), 'License expired');
  assert.equal(
    decision({ document: { status: 'Rejected' } }),
    'Verification required',
  );
  assert.equal(decision({ restriction: { status: 'Flagged' } }), 'Restricted');
  assert.equal(
    decision(
      { restriction: { status: 'Blocked' } },
      { restricted: 'Allow flagged customers' },
    ),
    'Restricted',
  );
  assert.equal(verification(seed.users.at(-1)), 'Blocked');
});
test('license scans require both sides, supported formats and the size limit', () => {
  const front = { type: 'image/png', size: 10 * 1024 * 1024 };
  assert.equal(validateFiles({ front, back: front }), undefined);
  assert.ok(validateFiles({ front }));
  for (const identity of [
    { ...front, size: front.size + 1 },
    { ...front, size: 0 },
    { ...front, type: 'text/html' },
  ])
    assert.ok(validateFiles({ front, back: front, identity }));
});
test('CSV export quotes commas and neutralizes spreadsheet formulas', () => {
  assert.equal(csv([['x,y', '"test"', '=1+1']]), '"x,y","""test""","\'=1+1"');
});
test('demo accounts match the documented password and use different salts', async () => {
  for (const user of [admin, staff, customer]) {
    assert.equal((await credentials('Rentora123!', user.salt)).hash, user.hash);
    assert.equal(user.password, undefined);
  }
  assert.notEqual(
    (await credentials('different', admin.salt)).hash,
    admin.hash,
  );
});
test('approvals need all submitted sides and an unexpired license', () => {
  const doc = { status: 'Pending', identity: true };
  const ready = (sides, expiry = '2028-01-01') =>
    reviewReady(doc, sides, expiry, '2026-12-18');
  assert.equal(ready(['front']), false);
  assert.equal(ready(['front', 'back']), false);
  assert.equal(ready(['front', 'back', 'identity']), true);
  assert.equal(ready(['front', 'back', 'identity'], '2026-12-17'), false);
  assert.equal(
    reviewReady(
      { status: 'Verified' },
      ['front', 'back'],
      '2028-01-01',
      '2026-12-18',
    ),
    false,
  );
});
test('pending count updates after approval, independent of restrictions', () => {
  const records = [...seed.users, account(seed, { role: 'Customer' })];
  assert.deepEqual(
    documentTotals(records).map((t) => t.count),
    [1, 2, 0, 1],
  );
  const result = records.map((u) =>
    u.cid === 'C-1002' ? { ...u, document: { status: 'Verified' } } : u,
  );
  assert.deepEqual(
    documentTotals(result).map((t) => t.count),
    [2, 1, 0, 1],
  );
});
test('staff cannot see private admin enquiries or other recipients', () => {
  const enquiry = { targets: [admin.id], status: 'Received' };
  const db = { messages: [...seed.messages, enquiry] };
  assert.deepEqual(notificationHistory(db, staff), [seed.messages[1]]);
  assert.deepEqual(inboxFor(db, customer), [seed.messages[0]]);
  assert.ok(inboxFor(db, admin).includes(enquiry));
  assert.deepEqual(notificationHistory(db, admin), db.messages);
});
test('scheduled in-app messages are delivered once, with no email or SMS dispatch', () => {
  const queue = ['In-app', 'Email', 'SMS'].map((channel) => ({
    channel,
    dueAt: 1000,
    status: 'Scheduled',
    targets: [customer.id],
  }));
  const early = scheduledInbox(queue, 999);
  assert.equal(early.nextDue, 1000);
  assert.equal(inboxFor(early, customer).length, 0);
  const due = scheduledInbox(queue, 1000);
  assert.equal(inboxFor(due, customer).length, 1);
  assert.deepEqual(
    due.messages.map((m) => m.status),
    ['Sent', 'Scheduled', 'Scheduled'],
  );
  assert.equal(scheduledInbox(due.messages, 1100).messages, due.messages);
});
test('date selection handles leap days and year boundaries', () => {
  assert.equal(followingDay('2028-02-28'), '2028-02-29');
  assert.equal(followingDay('2026-12-31'), '2027-01-01');
});
test('phone validation accepts local and international numbers, rejects empty symbols', () => {
  assert.ok(validPhone('071 222 3344'));
  assert.ok(validPhone('+94 71 222 3344'));
  assert.equal(validPhone('+++++++'), false);
  assert.equal(validPhone('1234xx1234'), false);
});
