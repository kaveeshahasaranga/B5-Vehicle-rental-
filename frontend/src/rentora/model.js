export const grants = {
  Customers: ['View', 'Create', 'Edit', 'Restrict'],
  Documents: ['View', 'Create', 'Verify'],
  Bookings: ['View', 'Manage'],
  'Staff accounts': ['View', 'Create', 'Edit'],
  Notifications: ['View', 'Create', 'Delete'],
  'Audit logs': ['View'],
  'System settings': ['View', 'Edit'],
  Fleet: ['Manage'],
  Finance: ['View', 'Create', 'Edit'],
};
export const baseRoles = [
  { name: 'Admin', description: 'Full system access', permissions: grants },
  {
    name: 'Staff',
    description: 'Manage daily rental operations',
    permissions: {
      Customers: ['View', 'Create', 'Edit'],
      Documents: ['View', 'Create', 'Verify'],
      Bookings: ['View', 'Manage'],
      'Staff accounts': ['View'],
      Notifications: ['View', 'Create'],
      Fleet: ['Manage'],
      Finance: ['View', 'Create'],
    },
  },
  { name: 'Customer', description: 'Manage own bookings', permissions: {} },
];
export function allowed(db, user, area, action = 'View') {
  if (!user || user.status !== 'Active') return false;
  if (!area) return true;
  if (area === 'Workspace') return user.role !== 'Customer';
  if (area === 'Personal') return user.role === 'Customer';
  if (area === 'Access') return user.role === 'Admin';
  const rights =
    db.roles.find((role) => role.name === user.role)?.permissions[area] || [];
  return (
    rights.includes(action) && (action === 'Manage' || rights.includes('View'))
  );
}
export function today(date = new Date()) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
}
export function eligibility(user, policy, now = new Date()) {
  if (
    user.status !== 'Active' ||
    user.restriction?.status === 'Blocked' ||
    (user.restriction && policy.restricted === 'Prevent booking')
  )
    return 'Restricted';
  if (!user.dob) return 'Date of birth required';
  const birth = new Date(user.dob + 'T00:00:00');
  birth.setFullYear(birth.getFullYear() + Number(policy.age));
  if (today(birth) > today(now)) return 'Below minimum age';
  if (!user.license || !user.expiry || user.document?.status !== 'Verified')
    return 'Verification required';
  if (user.expiry < today(now)) return 'License expired';
  const until = new Date(now);
  until.setDate(1);
  until.setMonth(until.getMonth() + Number(policy.months));
  until.setDate(
    Math.min(
      now.getDate(),
      new Date(until.getFullYear(), until.getMonth() + 1, 0).getDate(),
    ),
  );
  return user.expiry >= today(until) ? 'Eligible to rent' : 'Renew license';
}
export function verification(u) {
  return u.restriction?.status || u.document?.status || 'Not submitted';
}
export async function credentials(password, salt = crypto.randomUUID()) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      hash: 'SHA-256',
      iterations: 210000,
      salt: encoder.encode(salt),
    },
    key,
    256,
  );
  return {
    salt,
    hash: Array.from(new Uint8Array(bits), (b) =>
      b.toString(16).padStart(2, '0'),
    ).join(''),
  };
}
export function account(db, fields) {
  const id = 'U-' + String(db.users.length + 1).padStart(3, '0');
  const customer =
    fields.role === 'Customer'
      ? { cid: 'C-' + (1001 + db.users.filter((u) => u.cid).length) }
      : {};
  return { id, ...customer, joined: today(), status: 'Active', ...fields };
}
export const replace = (rows, updated) =>
  rows.map((row) => (row.id === updated.id ? updated : row));
export const stamp = (date = new Date()) =>
  date.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
export function csv(rows) {
  return rows
    .map((row) =>
      row
        .map((value) => {
          const text = String(value ?? '');
          return (
            '"' +
            (/^[\s]*[=+@-]/.test(text) ? "'" : '') +
            text.replaceAll('"', '""') +
            '"'
          );
        })
        .join(','),
    )
    .join('\r\n');
}

export function validateFiles(files) {
  if (!files.front || !files.back) return 'Choose both sides of your license.';
  for (const f of Object.values(files).filter(Boolean)) {
    if (
      !['application/pdf', 'image/png', 'image/jpeg'].includes(f.type) ||
      !f.size ||
      f.size > 10 * 1024 * 1024
    )
      return 'Use a non-empty PDF, JPG or PNG up to 10 MB per file.';
  }
}

export function followingDay(value) {
  const day = new Date((value || today()) + 'T12:00:00');
  day.setDate(day.getDate() + 1);
  return today(day);
}

// The personal inbox never includes another recipient's notifications.
// The admin history also includes scheduled messages and local enquiries.
export function inboxFor(db, user) {
  return db.messages.filter(
    (m) =>
      m.targets.includes(user.id) && ['Sent', 'Received'].includes(m.status),
  );
}
export function notificationHistory(db, user) {
  return user.role === 'Admin'
    ? db.messages
    : db.messages.filter(
        (m) =>
          (m.targets.includes(user.id) && m.status === 'Sent') ||
          m.authorId === user.id,
      );
}
export function documentTotals(users) {
  const customers = users.filter((u) => u.cid);
  return ['Verified', 'Pending', 'Rejected', 'Not submitted'].map((status) => ({
    status,
    count: customers.filter(
      (u) => (u.document?.status || 'Not submitted') === status,
    ).length,
  }));
}
export function reviewReady(doc, sides, expiry, now = today()) {
  return (
    !!expiry &&
    expiry >= now &&
    doc.status !== 'Verified' &&
    ['front', 'back', ...(doc.identity ? ['identity'] : [])].every((s) =>
      sides.includes(s),
    )
  );
}
export function validPhone(phone) {
  return (
    /^\+?[\d ()-]+$/.test(phone) &&
    /^[0-9]{7,15}$/.test(phone.replace(/\D/g, ''))
  );
}

// Resolve local delivery when the app opens, resumes or reaches the due time.
export function scheduledInbox(messages, now) {
  let nextDue = Infinity;
  let delivered = false;
  const updated = messages.map((message) => {
    if (message.channel !== 'In-app' || message.status !== 'Scheduled')
      return message;
    const due = message.dueAt ?? Date.parse(message.when);
    if (!Number.isFinite(due)) return message;
    if (due > now) {
      nextDue = Math.min(nextDue, due);
      return message;
    }
    delivered = true;
    return { ...message, status: 'Sent' };
  });
  return { messages: delivered ? updated : messages, nextDue };
}
