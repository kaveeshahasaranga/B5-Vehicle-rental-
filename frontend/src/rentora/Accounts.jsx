import { useState } from 'react';
import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router-dom';
import { Button, Card, Field, Form, Modal, Table } from './UI';
import { useRental } from './context';
import { account, credentials, grants, replace } from './model';

export function Users() {
  const { db, can } = useRental();
  const [params] = useSearchParams();
  const team = params.get('team') === 'active';
  const rows = db.users
    .filter((u) => !team || (!u.cid && u.status === 'Active'))
    .map((u) => {
      const values = [u.id, u.name, u.email, u.role, u.status];
      return {
        values,
        cells: [
          ...values,
          <div className="r-links">
            <Link to={'/users/' + u.id}>View</Link>
            {(u.cid
              ? can('Customers', 'Edit')
              : can('Staff accounts', 'Edit') &&
                (can('Access') || u.role === 'Staff')) && (
              <Link
                to={
                  u.cid
                    ? '/customers/' + u.cid + '/edit'
                    : '/users/' + u.id + '/edit'
                }
              >
                Edit
              </Link>
            )}
          </div>,
        ],
      };
    });
  return (
    <Table
      columns={['ID', 'Name', 'Email', 'Role', 'Status', 'Actions']}
      rows={rows}
      size={6}
      extra={team && <Link to="/users">Active staff · Show all users</Link>}
      search="Search name or email…"
      filter={4}
      action={
        can('Staff accounts', 'Create') && (
          <Button to="/users/new">Add staff</Button>
        )
      }
    />
  );
}
export function UserForm({ detail, customer }) {
  const { db, user, can, save, notify } = useRental();
  const { id } = useParams(),
    navigate = useNavigate();
  const person = db.users.find((u) => u.id === id);
  if (id && !person) return <p>Account not found.</p>;
  if (person?.cid && !detail)
    return <Link to={'/customers/' + person.cid}>View customer profile</Link>;
  const own = person?.id === user.id,
    admin = can('Access');
  const edit = person?.cid
    ? '/customers/' + person.cid + '/edit'
    : '/users/' + id + '/edit';
  const fields = detail
    ? [
        ['name', 'Full name'],
        ['email', 'Email'],
        ['role', 'Role'],
        ['status', 'Account status'],
        ['joined', 'Joined'],
        ['last', 'Last login'],
      ]
    : [];
  async function handle(data) {
    data.email = data.email.toLowerCase();
    if (db.users.some((u) => u.email === data.email && u.id !== id))
      return 'This email is already in use.';
    if (data.password) {
      Object.assign(data, await credentials(data.password));
      delete data.password;
    }
    const role = customer
      ? 'Customer'
      : own || !admin
        ? person?.role || 'Staff'
        : data.role;
    const updated = person
      ? { ...person, ...data, role }
      : { ...account(db, { ...data, role }) };
    if (
      save(
        { users: person ? replace(db.users, updated) : [...db.users, updated] },
        'Users',
        person ? 'Account updated' : 'Account created',
        updated.id,
      )
    ) {
      notify('Account saved.');
      navigate(customer ? '/customers' : '/users');
    }
  }
  const editable = person?.cid
    ? can('Customers', 'Edit')
    : can('Staff accounts', 'Edit') && (admin || person?.role === 'Staff');
  if (person && !detail && !admin && person.role !== 'Staff')
    return <p>Only administrators can edit this account.</p>;
  if (detail)
    return (
      <Card
        title="Account information"
        hint={person.id + ' · ' + person.name}
        cancel="/users"
        submit={editable ? 'Edit user' : 'Back to users'}
        onSave={() => navigate(editable ? edit : '/users')}
      >
        {fields.map(([key, label]) => (
          <Field
            key={key}
            label={label}
            readOnly
            defaultValue={person[key] || '—'}
          />
        ))}
        {person.cid && can('Customers') && (
          <Link to={'/customers/' + person.cid}>View profile</Link>
        )}
      </Card>
    );
  return (
    <Card
      title={customer ? 'Customer information' : 'Staff information'}
      cancel={customer ? '/customers' : '/users'}
      submit={customer ? 'Add customer' : 'Save staff'}
      onSave={handle}
    >
      <Field name="name" label="Full name" defaultValue={person?.name} />
      <Field
        name="email"
        label="Email"
        type="email"
        defaultValue={person?.email}
      />
      <Field
        name="phone"
        type="tel"
        label="Phone"
        defaultValue={person?.phone}
      />
      {!customer && (
        <>
          <Field
            name="branch"
            label="Branch"
            options={db.branches
              .filter((b) => b.status === 'Active' || b.name === person?.branch)
              .map((b) => b.name)}
            defaultValue={person?.branch}
          />
          <Field
            name="role"
            label="Role"
            disabled={own || !admin}
            options={db.roles
              .map((r) => r.name)
              .filter((n) => n !== 'Customer')}
            defaultValue={person?.role || 'Staff'}
          />
          <Field
            name="status"
            label="Account status"
            disabled={own}
            options={['Active', 'Inactive']}
            defaultValue={person?.status}
          />
        </>
      )}
      {!person && (
        <Field
          type="password"
          name="password"
          minLength={8}
          autoComplete="new-password"
          label="Initial password"
          placeholder="At least 8 characters"
        />
      )}
    </Card>
  );
}
export function Roles() {
  const { db, save, notify } = useRental();
  const [role, setRole] = useState(null);
  function submit({ name = role.name, description }) {
    if (
      db.roles.some(
        (r) =>
          r.name !== role.name && r.name.toLowerCase() === name.toLowerCase(),
      )
    )
      return 'Role already exists.';
    const next = { ...role, name, description };
    const roles = role.name
      ? db.roles.map((r) => (r.name === role.name ? next : r))
      : [...db.roles, next];
    const users = db.users.map((u) =>
      u.role === role.name ? { ...u, role: name } : u,
    );
    if (save({ roles, users }, 'Roles', 'Role saved', name)) {
      notify('Role saved. Assign it from Users & staff.');
      setRole(null);
    }
  }
  return (
    <>
      <Table
        search="Search roles…"
        filter={3}
        columns={['Role', 'Description', 'Members', 'Status', 'Actions']}
        extra={<Link to="/permissions">Permissions</Link>}
        action={
          <Button onClick={() => setRole({ permissions: {} })}>Add role</Button>
        }
        rows={db.roles.map((r) => {
          const values = [
            r.name,
            r.description,
            db.users.filter((u) => u.role === r.name).length,
            'Active',
          ];
          return {
            values,
            cells: [
              ...values,
              <button onClick={() => setRole(r)}>Edit</button>,
            ],
          };
        })}
      />
      {role && (
        <Modal
          title={role.name ? 'Edit role' : 'Add role'}
          close={() => setRole(null)}
        >
          <Form submit="Save role" onSave={submit}>
            <Field
              name="name"
              label="Role"
              readOnly={['Admin', 'Customer', 'Staff'].includes(role.name)}
              defaultValue={role.name}
            />
            <Field
              name="description"
              label="Description"
              defaultValue={role.description}
            />
          </Form>
        </Modal>
      )}
    </>
  );
}
export function Permissions() {
  const { db, save, notify } = useRental();
  const [selected, setSelected] = useState('Staff');
  const [draft, setDraft] = useState(
    db.roles.find((r) => r.name === 'Staff').permissions,
  );
  const [nextRole, requestRole] = useState('');
  const changed =
    JSON.stringify(draft) !==
    JSON.stringify(db.roles.find((r) => r.name === selected)?.permissions);
  function choose(name) {
    setSelected(name);
    setDraft(db.roles.find((r) => r.name === name).permissions);
    requestRole('');
  }
  const actions = [
    'View',
    'Create',
    'Edit',
    'Delete',
    'Restrict',
    'Verify',
    'Manage',
  ];
  function toggle(area, action) {
    const set = new Set(draft[area]);
    if (set.has(action)) {
      set.delete(action);
      if (action === 'View') set.clear();
    } else {
      set.add(action);
      if (action !== 'Manage') set.add('View');
    }
    setDraft({ ...draft, [area]: [...set] });
  }
  function persist() {
    const roles = db.roles.map((r) =>
      r.name === selected ? { ...r, permissions: draft } : r,
    );
    if (save({ roles }, 'Roles', 'Permissions updated', selected))
      notify('Permissions saved.');
  }
  return (
    <>
      <div className="r-links">
        <Link to="/roles">Back to roles</Link>
        {changed && <span role="status">Unsaved changes</span>}
      </div>
      <Table
        search="Search permission…"
        size={10}
        columns={['Function', ...actions]}
        extra={
          <select
            aria-label="Role"
            value={selected}
            onChange={(e) =>
              changed ? requestRole(e.target.value) : choose(e.target.value)
            }
          >
            {db.roles
              .filter((r) => !['Admin', 'Customer'].includes(r.name))
              .map((r) => (
                <option key={r.name}>{r.name}</option>
              ))}
          </select>
        }
        action={
          <Button disabled={!changed} onClick={persist}>
            Save permissions
          </Button>
        }
        rows={Object.entries(grants).map(([area, rights]) => ({
          values: [area],
          cells: [
            area,
            ...actions.map((action) =>
              rights.includes(action) ? (
                <input
                  aria-label={area + ' ' + action}
                  type="checkbox"
                  checked={draft[area]?.includes(action) || false}
                  onChange={() => toggle(area, action)}
                />
              ) : (
                '—'
              ),
            ),
          ],
        }))}
      />
      {nextRole && (
        <Modal
          title="Discard permission changes?"
          close={() => requestRole('')}
        >
          <p>Your changes to {selected} have not been saved.</p>
          <div className="r-actions">
            <Button secondary onClick={() => requestRole('')}>
              Keep editing
            </Button>
            <Button onClick={() => choose(nextRole)}>Discard and switch</Button>
          </div>
        </Modal>
      )}
    </>
  );
}
