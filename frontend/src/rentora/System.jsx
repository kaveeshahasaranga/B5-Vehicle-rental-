import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Button, Card, Confirm, Field, Modal, Table, Status } from './UI';
import { useRental } from './context';
import { replace, stamp, documentTotals, notificationHistory } from './model';
import {
  Users,
  BadgeCheck,
  Files,
  Contact,
  ArrowUpRight,
  History,
  ChevronRight,
  CircleCheck,
} from 'lucide-react';
import { initialVehicles } from '../data/vehiclesData';

export function Notifications() {
  const { db, user, can, save, notify } = useRental();
  const [message, select] = useState(null),
    [remove, setRemove] = useState(false);
  const messages = notificationHistory(db, user);
  function openMessage(m) {
    if (m.targets.includes(user.id) && !m.readBy?.includes(user.id)) {
      const next = { ...m, readBy: [...(m.readBy || []), user.id] };
      save(
        { messages: replace(db.messages, next) },
        'Notifications',
        'Notification read',
        m.id,
      );
    }
    select(m);
  }
  function cancel() {
    if (
      save(
        { messages: db.messages.filter((m) => m.id !== message.id) },
        'Notifications',
        'Notification removed',
        message.id,
      )
    ) {
      setRemove(false);
      select(null);
      notify('Notification removed.');
    }
  }
  return (
    <>
      <Table
        search="Search notifications…"
        filter={4}
        columns={['Notification', 'Recipient', 'Channel', 'Sent at', 'Status']}
        download="notifications"
        extra={
          can('Notifications', 'Create') && (
            <Link to="/notifications/new">Create notification</Link>
          )
        }
        rows={messages.map((m) => {
          const values = [m.title, m.recipient, m.channel, m.time, m.status];
          return {
            values,
            cells: [
              <button onClick={() => openMessage(m)}>
                {m.targets.includes(user.id) &&
                  !m.readBy?.includes(user.id) &&
                  ['Sent', 'Received'].includes(m.status) && (
                    <span className="rt-unread" aria-label="Unread" />
                  )}
                {m.title}
              </button>,
              ...values.slice(1),
            ],
          };
        })}
      />
      {message && !remove && (
        <Modal title={message.title} close={() => select(null)}>
          <p>
            {message.recipient} · {message.channel} · {message.time}
          </p>
          <p>{message.message}</p>
          {can('Notifications', 'Delete') && (
            <Button secondary onClick={() => setRemove(true)}>
              Remove
            </Button>
          )}
        </Modal>
      )}
      {remove && (
        <Confirm
          title="Remove notification?"
          close={() => setRemove(false)}
          onConfirm={cancel}
        >
          {message.title}
        </Confirm>
      )}
    </>
  );
}
const templates = {
  'Booking reminder': 'Your upcoming rental is confirmed.',
  'Return reminder': 'Please return your vehicle by the agreed time.',
  'License renewal': 'Please upload your renewed driving license.',
  Custom: '',
};
export function Compose() {
  const { db, save, notify, user } = useRental(),
    navigate = useNavigate();
  const [template, setTemplate] = useState('Booking reminder'),
    [schedule, setSchedule] = useState('Send now');
  const [pending, setPending] = useState(null);
  const active = db.users.filter((u) => u.status === 'Active');
  function prepare(form) {
    if (form.when && new Date(form.when) <= new Date())
      return 'Choose a future send time.';
    const targets = active.filter((u) =>
      form.recipient === 'All customers'
        ? u.cid
        : form.recipient === 'All staff'
          ? !u.cid
          : form.recipient === u.id,
    );
    if (!targets.length) return 'Select an active recipient.';
    const recipient =
      active.find((u) => u.id === form.recipient)?.name || form.recipient;
    setPending({
      ...form,
      authorId: user.id,
      dueAt: form.when ? new Date(form.when).getTime() : undefined,
      recipient,
      id: crypto.randomUUID(),
      targets: targets.map((u) => u.id),
      time: stamp(form.when ? new Date(form.when) : new Date()),
      status: form.when
        ? 'Scheduled'
        : form.channel === 'In-app'
          ? 'Sent'
          : 'Queued',
    });
  }
  function send() {
    if (
      save(
        { messages: [pending, ...db.messages] },
        'Notifications',
        'Notification ' + pending.status.toLowerCase(),
        pending.id,
      )
    ) {
      notify(
        pending.status === 'Sent'
          ? 'Saved to local inbox.'
          : 'Saved in the demo queue. No external message sent.',
      );
      navigate('/notifications');
    }
  }
  return (
    <>
      <Card
        title="Create notification"
        hint="In-app messages go to the local inbox. Email and SMS stay in the demo queue."
        cancel="/notifications"
        submit="Send notification"
        onSave={prepare}
      >
        <Field
          key={'title' + template}
          label="Title"
          name="title"
          defaultValue={template === 'Custom' ? '' : template}
        />
        <Field
          label="Recipient"
          name="recipient"
          options={[
            'All customers',
            'All staff',
            ...active.map((u) => ({
              label: u.name + ' · ' + u.id,
              value: u.id,
            })),
          ]}
        />
        <Field
          label="Channel"
          name="channel"
          options={['In-app', 'Email', 'SMS']}
        />
        <Field
          key={template}
          type="textarea"
          label="Message"
          name="message"
          defaultValue={templates[template]}
        />
        <Field
          label="Send time"
          options={['Send now', 'Schedule']}
          value={schedule}
          onChange={(e) => setSchedule(e.target.value)}
        />
        <Field
          label="Template"
          name="template"
          options={Object.keys(templates)}
          value={template}
          onChange={(e) => setTemplate(e.target.value)}
        />
        {schedule === 'Schedule' && (
          <Field
            name="when"
            label="Scheduled time (device local time)"
            type="datetime-local"
          />
        )}
      </Card>
      {pending && (
        <Confirm
          title="Save notification?"
          close={() => setPending(null)}
          onConfirm={send}
        >
          {pending.title} · {pending.recipient} · {pending.channel}. This demo
          saves messages locally only.
        </Confirm>
      )}
    </>
  );
}
export function Logs({ activity }) {
  const { db } = useRental();
  return (
    <Table
      columns={
        activity
          ? ['Time', 'Performed by', 'Action', 'Record', 'Status']
          : ['Timestamp', 'User', 'Module', 'Action', 'Result']
      }
      filter={activity ? 1 : 2}
      search={activity ? 'Search activities…' : 'Search event or user…'}
      download={activity ? 'activity-history' : 'audit-log'}
      extra={
        <Link to={activity ? '/audit' : '/activity'}>
          {activity ? 'Audit log' : 'Activity history'}
        </Link>
      }
      action={activity ? 'Export history' : 'Export log'}
      rows={db.logs.map(([time, actor, area, action, id]) => ({
        values: activity
          ? [time, actor, action, id, 'Completed']
          : [time, actor, area, action, 'Success'],
      }))}
    />
  );
}
function SettingsLinks() {
  return (
    <div className="r-links">
      <NavLink to="/settings">Business</NavLink>
      <NavLink to="/branches">Branches</NavLink>
      <NavLink to="/policy">Policies</NavLink>
    </div>
  );
}
export function Settings({ policy }) {
  const { db, save, notify, can } = useRental(),
    navigate = useNavigate();
  const key = policy ? 'policy' : 'business',
    data = db[key],
    editable = can('System settings', 'Edit');
  const inputs = policy
    ? [
        ['age', 'Minimum age (years)', { type: 'number', min: 1, max: 100 }],
        [
          'months',
          'Minimum licence validity (months)',
          { type: 'number', min: 0, max: 120 },
        ],
        ['notice', 'Cancellation notice (hours)', { type: 'number', min: 0 }],
        [
          'grace',
          'Late return grace period (minutes)',
          { type: 'number', min: 0 },
        ],
        [
          'deposit',
          'Deposit requirement',
          { options: ['Required', 'Optional'] },
        ],
        [
          'restricted',
          'Restricted customers',
          { options: ['Prevent booking', 'Allow flagged customers'] },
        ],
      ]
    : [
        ['name', 'Business name'],
        ['email', 'Email', { type: 'email' }],
        ['phone', 'Phone', { type: 'tel' }],
        ['currency', 'Currency', { options: ['LKR', 'USD', 'EUR', 'GBP'] }],
        [
          'timezone',
          'Timezone',
          {
            options: [
              ...new Set([
                data.timezone,
                ...Intl.supportedValuesOf('timeZone'),
              ]),
            ],
          },
        ],
        ['address', 'Address'],
      ];
  function handle(values) {
    if (!editable) return navigate('/dashboard');
    if (
      save(
        { [key]: values },
        'Settings',
        policy ? 'Rental policies updated' : 'Business settings updated',
        key,
      )
    )
      notify('Changes saved.');
  }
  return (
    <>
      <SettingsLinks />
      <Card
        title={policy ? 'Rental policies' : 'Business information'}
        onSave={handle}
        cancel="/dashboard"
        submit={editable ? 'Save changes' : 'Back'}
      >
        {inputs.map(([name, label, attrs]) => (
          <Field
            key={name}
            name={name}
            label={label}
            defaultValue={data[name]}
            disabled={!editable}
            {...attrs}
          />
        ))}
      </Card>
    </>
  );
}
export function Branches() {
  const { db, save, notify, can } = useRental(),
    editable = can('System settings', 'Edit');
  const [current, setCurrent] = useState(db.branches[0]);
  function editBranch(branch) {
    setCurrent(branch);
    requestAnimationFrame(() =>
      document.getElementById('branch-name')?.focus(),
    );
  }
  function submit(values) {
    if (
      db.branches.some(
        (b) =>
          b.name.toLowerCase() === values.name.toLowerCase() &&
          b.id !== current.id,
      )
    )
      return 'Branch already exists.';
    const next = { ...values, id: current.id || crypto.randomUUID() };
    const branches = current.id
      ? replace(db.branches, next)
      : [...db.branches, next];
    if (!branches.some((b) => b.status === 'Active'))
      return 'Keep at least one branch active.';
    const users = db.users.map((u) =>
      current.id && u.branch === current.name ? { ...u, branch: next.name } : u,
    );
    const vehicles = (db.vehicles || initialVehicles).map((v) =>
      current.id && v.branch === current.name ? { ...v, branch: next.name } : v,
    );
    if (
      save({ branches, users, vehicles }, 'Settings', 'Branch saved', next.name)
    ) {
      notify('Branch saved.');
      setCurrent(next);
    }
  }
  return (
    <>
      <SettingsLinks />
      <Table
        columns={['Branch', 'Location', 'Contact', 'Hours', 'Status']}
        search="Search branches…"
        filter={4}
        action={
          editable && <Button onClick={() => editBranch({})}>Add branch</Button>
        }
        rows={db.branches.map((b) => {
          const values = [b.name, b.location, b.phone, b.hours, b.status];
          return {
            values,
            cells: [
              editable ? (
                <button onClick={() => editBranch(b)}>{b.name}</button>
              ) : (
                b.name
              ),
              ...values.slice(1),
            ],
          };
        })}
      />
      {editable && (
        <Card
          key={current.id || 'new'}
          title={current.id ? 'Edit branch' : 'Add branch'}
          onSave={submit}
          submit="Save branch"
          cancel="/settings"
        >
          <Field
            id="branch-name"
            label="Branch name"
            name="name"
            defaultValue={current.name}
          />
          <Field
            label="Opening hours"
            name="hours"
            defaultValue={current.hours}
            placeholder="08:00–18:00"
          />
          <Field
            label="Location"
            name="location"
            defaultValue={current.location}
          />
          <Field
            label="Contact"
            name="phone"
            type="tel"
            defaultValue={current.phone}
          />
          <Field
            label="Status"
            name="status"
            options={['Active', 'Inactive']}
            defaultValue={current.status}
          />
        </Card>
      )}
    </>
  );
}

export function Dashboard() {
  const { db, user, can } = useRental();
  const customers = db.users.filter((u) => u.cid);
  const totals = documentTotals(customers);
  const pending = customers.filter((u) => u.document?.status === 'Pending');
  const active = db.users.filter((u) => !u.cid && u.status === 'Active');
  const stats = [
    [
      'Registered users',
      db.users.length,
      Users,
      '/users',
      can('Staff accounts'),
    ],
    [
      'Verified customers',
      totals[0].count,
      BadgeCheck,
      '/customers?status=Verified',
      can('Customers'),
    ],
    [
      'Pending documents',
      pending.length,
      Files,
      '/documents?status=Pending',
      can('Documents'),
    ],
    [
      'Active staff',
      active.length,
      Contact,
      '/users?team=active',
      can('Staff accounts'),
    ],
  ].filter((s) => s[4]);
  const activity = db.logs
    .filter((row) => can('Audit logs') || row[5] === user.id)
    .slice(0, 4);
  return (
    <>
      {stats.length > 0 && (
        <section className="r-stats">
          {stats.map(([title, count, Icon, to]) => (
            <Link key={title} to={to} className="r-card">
              <span className="rt-stat-icon">
                <Icon size={20} />
              </span>
              <div>
                {title}
                <strong>{count}</strong>
              </div>
              <ArrowUpRight size={16} />
            </Link>
          ))}
        </section>
      )}
      <section className="r-charts">
        {can('Customers') && (
          <article className="r-card rt-breakdown">
            <h2>License verification</h2>
            <div className="rt-track" aria-hidden="true">
              {totals.map(({ status, count }) => (
                <span key={status} style={{ flex: count }} />
              ))}
            </div>
            <div className="rt-key">
              {totals.map(({ status, count }) => (
                <div key={status}>
                  <i />
                  {status}
                  <strong>{count}</strong>
                </div>
              ))}
            </div>
          </article>
        )}
        <article className="r-card rt-recent">
          <div className="r-row">
            <h2>Recent activity</h2>
            {can('Audit logs') && <Link to="/activity">View all</Link>}
          </div>
          {activity.map(([time, actor, , action], i) => (
            <div className="rt-event" key={i}>
              <History size={16} />
              <div>
                {action}
                <small>{actor}</small>
              </div>
              <time>{time}</time>
            </div>
          ))}
          {!activity.length && <p>Your recent changes will appear here.</p>}
        </article>
      </section>
      {can('Documents') && (
        <section className="r-card rt-queue">
          <div className="r-row">
            <h2>Documents awaiting review</h2>
            <Link to="/documents">All documents</Link>
          </div>
          {pending.slice(0, 4).map((u) => (
            <Link
              className="rt-review-item"
              key={u.cid}
              to={'/documents/' + u.cid}
            >
              <span>{u.name[0]}</span>
              <div>
                <strong>{u.name}</strong>
                <small>{u.cid} · Driving license</small>
              </div>
              {u.restriction && <Status>{u.restriction.status}</Status>}
              <span>Review</span>
              <ChevronRight size={18} />
            </Link>
          ))}
          {!pending.length && (
            <p>
              <CircleCheck size={18} />
              All submitted documents have been reviewed.
            </p>
          )}
        </section>
      )}
    </>
  );
}
