import {
  CloudUpload,
  FileCheck2,
  X,
  ShieldCheck,
  UserRound,
  History,
} from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router-dom';
import { useRental } from './context';
import { Button, Card, Confirm, Field, Table, Status, Modal } from './UI';
import {
  validateFiles,
  eligibility,
  replace,
  today,
  reviewReady,
  stamp,
} from './model';
import { fileStore } from './files';

export function Customers({ documents }) {
  const { db, can } = useRental();
  const [params] = useSearchParams();
  const customers = db.users.filter((u) => u.cid && (!documents || u.document));
  if (documents)
    customers.sort(
      (a, b) =>
        Number(b.document.status === 'Pending') -
        Number(a.document.status === 'Pending'),
    );

  return (
    <Table
      key={params.toString()}
      initialFilter={params.get('status') || ''}
      search={
        documents
          ? 'Search name, ID or license…'
          : 'Search name, email, phone or ID…'
      }
      filter={3}
      extra={
        !documents &&
        can('Customers', 'Restrict') && (
          <Link to="/restrictions">Blacklist / flags</Link>
        )
      }
      action={
        !documents &&
        can('Customers', 'Create') && (
          <Button to="/customers/new">Add customer</Button>
        )
      }
      columns={[
        'ID',
        'Name',
        documents ? 'License' : 'Email',
        'Verification',
        'Restriction',
        'Actions',
      ]}
      rows={customers.map((u) => {
        const values = [
          u.cid,
          u.name,
          documents ? u.license : u.email,
          u.document?.status || 'Not submitted',
          u.restriction?.status || 'None',
        ];
        return {
          values: [...values, u.phone, u.email, u.license],
          cells: [
            ...values.slice(0, 4),
            u.restriction ? <Status>{u.restriction.status}</Status> : '—',
            <Link
              to={documents ? '/documents/' + u.cid : '/customers/' + u.cid}
            >
              {documents ? 'Review' : 'View profile'}
            </Link>,
          ],
        };
      })}
    />
  );
}
export function Customer({ mode }) {
  const { user, db } = useRental(),
    { cid } = useParams();
  const person = user.cid ? user : db.users.find((u) => u.cid === cid);
  if (!person) return <p>Customer not found.</p>;
  const base = user.cid ? '/profile' : '/customers/' + person.cid;
  if (mode === 'upload') return <Upload person={person} base={base} />;
  if (mode === 'review')
    return <Review key={person.document?.id || person.cid} person={person} />;
  if (mode === 'history')
    return (
      <Table
        columns={['Booking', 'Vehicle', 'Pickup', 'Return', 'Status', 'Total']}
        search="Search booking or vehicle…"
        filter={4}
        empty="No previous rentals for this customer."
        download="rental-history"
        extra={<Link to={base}>Profile</Link>}
        rows={db.rentals
          .filter((r) => r.cid === person.cid)
          .map((r) => ({ values: r.row }))}
      />
    );
  return <Profile person={person} base={base} editing={mode === 'edit'} />;
}
function Profile({ person: u, base, editing }) {
  const { user, db, can, save, notify } = useRental(),
    navigate = useNavigate();
  const editable = user.cid || can('Customers', 'Edit');
  const status = eligibility(u, db.policy);
  if (!editing)
    return (
      <section className="r-card rt-profile">
        <div className="rt-profile-head">
          <span>
            <UserRound />
          </span>
          <div>
            <h2>{u.name}</h2>
            <p>
              {u.cid} · {u.email}
            </p>
          </div>
          {editable && <Button to={base + '/edit'}>Edit profile</Button>}
        </div>
        <div className="rt-eligibility">
          <ShieldCheck />
          <div>
            <h3>Rental eligibility</h3>
            <Status>{status}</Status>
          </div>
          {status === 'Date of birth required' && editable && (
            <Link to={base + '/edit'}>Complete profile</Link>
          )}
        </div>
        {u.restriction && (
          <p className="rt-warning">
            <strong>{u.restriction.status}</strong> · {u.restriction.reason}
          </p>
        )}
        {u.document?.reason && (
          <p className="rt-warning">Rejection reason · {u.document.reason}</p>
        )}
        <dl>
          {[
            ['Phone', u.phone],
            ['Address', u.address],
            ['Date of birth', u.dob],
            ['Driving license', u.license],
            ['License class', u.licenseClass],
            ['Expiry date', u.expiry],
            [
              'Verification',
              <Status>{u.document?.status || 'Not submitted'}</Status>,
            ],
            ['Account', <Status>{u.status}</Status>],
          ].map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value || 'Not provided'}</dd>
            </div>
          ))}
        </dl>
        <div className="r-links">
          {(user.cid || can('Documents', 'Create')) && (
            <Button to={base + '/upload'}>
              <CloudUpload size={17} />
              {u.document?.status === 'Rejected'
                ? 'Resubmit documents'
                : 'Upload documents'}
            </Button>
          )}
          {!user.cid && u.document && can('Documents') && (
            <Link to={'/documents/' + u.cid}>Review documents</Link>
          )}
          {(user.cid || can('Bookings')) && (
            <Link to={base + '/history'}>
              <History size={17} />
              Rental history
            </Link>
          )}
          {can('Customers', 'Restrict') && (
            <Link to={'/restrictions/' + u.cid}>Manage restrictions</Link>
          )}
          {!user.cid && <Link to="/customers">Back to customers</Link>}
        </div>
      </section>
    );
  function submit(data) {
    data.email = data.email.toLowerCase();
    if (db.users.some((x) => x.email === data.email && x.id !== u.id))
      return 'This email is already registered.';
    const updated = { ...u, ...data };
    if (
      u.document?.status === 'Verified' &&
      (u.name !== updated.name || u.dob !== updated.dob)
    )
      updated.document = { ...u.document, status: 'Pending' };
    if (
      save(
        { users: replace(db.users, updated) },
        'Customers',
        'Profile updated',
        u.cid,
      )
    ) {
      notify('Profile updated.');
      navigate(base);
    }
  }
  return (
    <Card
      title="Personal details"
      hint={
        u.document
          ? 'Changes to your name or birth date require review. Upload new documents to replace your license.'
          : 'Add your date of birth to check rental eligibility.'
      }
      onSave={submit}
      submit="Save changes"
      cancel={base}
    >
      <Field name="name" label="Full name" defaultValue={u.name} />
      <Field name="email" type="email" label="Email" defaultValue={u.email} />
      <Field name="phone" type="tel" label="Phone" defaultValue={u.phone} />
      <>
        <Field name="address" label="Address" defaultValue={u.address} />
        <Field
          name="dob"
          label="Date of birth"
          type="date"
          defaultValue={u.dob}
          max={today()}
        />
      </>
      <Field
        name="license"
        readOnly={!!u.document}
        label="Driving license"
        required={false}
        defaultValue={u.license}
        placeholder="Not provided"
      />
      {!user.cid && can('Staff accounts', 'Edit') && (
        <Field
          name="status"
          label="Account status"
          options={['Active', 'Inactive']}
          defaultValue={u.status}
        />
      )}
    </Card>
  );
}
function Drop({ name, label, onPick, file }) {
  const [drag, setDrag] = useState(false);
  const input = useRef(null);
  const [preview, setPreview] = useState(false);
  const [error, setError] = useState('');
  function pick(f) {
    setDrag(false);
    const reason = f && validateFiles({ front: f, back: f });
    setError(reason || '');
    onPick(reason ? null : f);
    input.current.value = '';
  }
  return (
    <div className="r-field">
      <span>{label}</span>
      <div
        className={
          'r-drop ' + (drag ? 'rt-drag ' : '') + (file ? 'rt-picked' : '')
        }
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          pick(e.dataTransfer.files[0]);
        }}
      >
        <input
          ref={input}
          aria-label={label}
          name={name}
          type="file"
          accept=".pdf,.jpg,.jpeg,.png"
          onChange={(e) => pick(e.target.files[0])}
        />
        {file ? <FileCheck2 /> : <CloudUpload />}
        <span>{file ? file.name : 'Drop a PDF, JPG or PNG here'}</span>
        <strong>{file ? 'Replace file' : 'Choose file'}</strong>
      </div>
      {file && (
        <div className="r-row">
          <span>{Math.ceil(file.size / 1024)} KB</span>
          <button type="button" onClick={() => setPreview(true)}>
            Preview
          </button>
          <button
            type="button"
            className="rt-icon"
            aria-label={'Remove ' + label}
            onClick={() => pick(null)}
          >
            <X size={16} />
          </button>
        </div>
      )}
      {error && (
        <span role="alert" className="rt-issue">
          {error}
        </span>
      )}
      {preview && (
        <Modal title={label} close={() => setPreview(false)}>
          <Preview file={file} />
        </Modal>
      )}
    </div>
  );
}
function Upload({ person, base }) {
  const { db, save, notify, can } = useRental(),
    navigate = useNavigate();
  const [files, setFiles] = useState({});
  const [pending, setPending] = useState(null);
  async function handle(data, confirmed = false) {
    const error = validateFiles(files);
    if (error) return error;
    if (person.document && !confirmed) {
      setPending(data);
      return;
    }
    const id = crypto.randomUUID();
    await fileStore(id, files);
    const updated = {
      ...person,
      license: data.license,
      expiry: data.expiry,
      licenseClass: data.licenseClass,
      document: { id, status: 'Pending', identity: !!files.identity },
    };
    if (
      save(
        { users: replace(db.users, updated) },
        'Documents',
        'Documents submitted',
        person.cid,
      )
    ) {
      if (person.document?.id)
        fileStore(person.document.id, null).catch(() =>
          notify('Previous files could not be cleared.'),
        );
      notify('Documents submitted for review.');
      navigate(can('Customers') || can('Personal') ? base : '/documents');
    } else {
      await fileStore(id, null);
    }
  }
  return (
    <>
      <Card
        title="Driving license"
        hint="Upload clear front and back images. Maximum 10 MB per file. Use sample documents only in this local demo."
        submit="Submit documents"
        cancel={base}
        onSave={handle}
      >
        <Field
          label="License number"
          name="license"
          placeholder="Enter license number"
          defaultValue={person.license}
        />
        <Field
          label="Expiry date"
          name="expiry"
          type="date"
          min={today()}
          defaultValue={person.expiry}
        />
        {['front', 'back', 'identity'].map((name, i) => (
          <Drop
            key={name}
            name={name}
            label={
              [
                'Front of license',
                'Back of license',
                'Identity document (optional)',
              ][i]
            }
            file={files[name]}
            onPick={(f) => setFiles({ ...files, [name]: f })}
          />
        ))}
        <Field
          label="License class"
          name="licenseClass"
          defaultValue={person.licenseClass || 'B'}
        />
      </Card>
      {pending && (
        <Confirm
          title="Replace submitted documents?"
          close={() => setPending(null)}
          onConfirm={async () => {
            const data = pending;
            setPending(null);
            try {
              await handle(data, true);
            } catch {
              notify('Upload failed. Try again.');
            }
          }}
        >
          Your previous submission will be replaced. Verification will return to
          pending.
        </Confirm>
      )}
    </>
  );
}
function Preview({ file }) {
  const preview = useRef(null),
    anchor = useRef(null);
  useEffect(() => {
    const path = URL.createObjectURL(file);
    preview.current.src = path;
    anchor.current.href = path;
    return () => URL.revokeObjectURL(path);
  }, [file]);
  return (
    <>
      {file.type === 'application/pdf' ? (
        <iframe ref={preview} title="Document" />
      ) : (
        <img ref={preview} alt={file.name} />
      )}
      <a ref={anchor} target="_blank" rel="noreferrer">
        Open full document
      </a>
    </>
  );
}
function Review({ person: u }) {
  const { db, save, notify, can } = useRental(),
    navigate = useNavigate();
  const [side, setSide] = useState('front'),
    [decision, setDecision] = useState(''),
    [reason, setReason] = useState(''),
    [files, setFiles] = useState(null);
  const [seen, setSeen] = useState(['front']);
  const doc = u.document;
  useEffect(() => {
    let ignore = false;
    if (doc?.id)
      fileStore(doc.id)
        .then((result) => {
          if (!ignore) setFiles(result || {});
        })
        .catch(() => {
          if (!ignore) setFiles({});
        });
    return () => {
      ignore = true;
    };
  }, [doc?.id]);
  if (!doc) return <p>No documents submitted.</p>;
  const ready = reviewReady(doc, seen, u.expiry);
  function review() {
    if (decision === 'Verified' && !ready) return;
    const updated = {
      ...u,
      document: {
        ...doc,
        status: decision,
        reason: decision === 'Rejected' ? reason.trim() : '',
      },
    };
    const msg = {
      id: crypto.randomUUID(),
      title: 'License ' + (decision === 'Verified' ? 'approved' : 'rejected'),
      message: updated.document.reason || 'Your driving license was approved.',
      recipient: u.name,
      targets: [u.id],
      channel: 'In-app',
      time: stamp(),
      status: 'Sent',
    };
    if (
      save(
        { users: replace(db.users, updated), messages: [msg, ...db.messages] },
        'Documents',
        msg.title,
        u.cid,
      )
    ) {
      notify(msg.title);
      navigate('/documents');
    }
  }
  const missing =
    !doc.demo &&
    (!files?.front || !files?.back || (doc.identity && !files?.identity));
  return (
    <div className="r-review">
      <section className="r-card">
        <h2>
          {side === 'identity'
            ? 'Identity document'
            : 'Driving license — ' + (side === 'front' ? 'Front' : 'Back')}
        </h2>
        {doc.demo ? (
          <div className="r-sample">
            <small>DEMO DOCUMENT</small>
            <h3>Driving Licence</h3>
            <strong>{u.name}</strong>
            {side === 'front' ? (
              <p>Licence No. {u.license}</p>
            ) : (
              <p>
                Class {u.licenseClass} · {u.address}
              </p>
            )}
            <p>Expiry • {u.expiry}</p>
          </div>
        ) : files?.[side] ? (
          <Preview key={side} file={files[side]} />
        ) : (
          <p>{files ? 'File unavailable in this browser.' : 'Loading…'}</p>
        )}
        <div className="r-links">
          {['front', 'back', ...(doc.identity ? ['identity'] : [])]
            .filter((s) => s !== side)
            .map((s) => (
              <Button
                key={s}
                secondary
                onClick={() => {
                  setSide(s);
                  setSeen([...new Set([...seen, s])]);
                }}
              >
                View {s}
              </Button>
            ))}
        </div>
      </section>
      <section className="r-card">
        <h2>Review decision</h2>
        <p>
          Current status · <Status>{doc.status}</Status>
        </p>
        <p>
          {u.name} · {u.license} · {u.expiry}
        </p>
        {can('Documents', 'Verify') && (
          <>
            <Field
              label="Rejection reason"
              value={reason}
              required={false}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Required to reject this submission"
            />
            <p>
              {u.expiry < today()
                ? 'This license has expired.'
                : doc.status === 'Verified'
                  ? 'This license has already been approved.'
                  : !ready
                    ? 'Open every submitted side and identity document before approval.'
                    : 'Check the license number and expiry before approval.'}
            </p>
            <Button
              disabled={missing || !ready}
              onClick={() => setDecision('Verified')}
            >
              Approve
            </Button>
            <Button
              className="rt-danger"
              secondary
              disabled={!reason.trim() || missing}
              onClick={() => setDecision('Rejected')}
            >
              Reject
            </Button>
          </>
        )}
        {doc.reason && <p>Rejection reason · {doc.reason}</p>}
        <Link to="/documents">Back to documents</Link>
      </section>
      {decision && (
        <Confirm
          title={
            decision === 'Verified' ? 'Approve license?' : 'Reject license?'
          }
          close={() => setDecision('')}
          onConfirm={review}
        >
          {u.name} · {decision === 'Rejected' ? reason : u.license}
        </Confirm>
      )}
    </div>
  );
}
export function Restrictions() {
  const { db, save, notify } = useRental(),
    { cid } = useParams();
  const customers = db.users.filter((u) => u.cid);
  const [id, setId] = useState(
      customers.find((u) => u.cid === cid)?.cid || customers[0]?.cid,
    ),
    [pending, setPending] = useState(null);
  const selected = customers.find((u) => u.cid === id);
  function apply() {
    const restriction = pending.remove ? null : { ...pending, date: today() };
    if (
      save(
        { users: replace(db.users, { ...selected, restriction }) },
        'Customers',
        restriction
          ? restriction.status + ' · ' + restriction.reason
          : 'Restriction removed',
        id,
      )
    ) {
      setPending(null);
      notify('Restriction updated.');
    }
  }
  return (
    <>
      <Table
        columns={['Customer', 'Reason', 'Date', 'Status', 'Action']}
        filter={3}
        search="Search restricted customer…"
        action={
          <Button
            onClick={() => document.getElementById('restriction').focus()}
          >
            Flag customer
          </Button>
        }
        rows={customers
          .filter((u) => u.restriction)
          .map((u) => {
            const values = [
              u.name,
              u.restriction.reason,
              u.restriction.date,
              u.restriction.status,
            ];
            return {
              values,
              cells: [
                ...values,
                <button
                  onClick={() => {
                    setId(u.cid);
                    requestAnimationFrame(() =>
                      document.getElementById('restriction')?.focus(),
                    );
                  }}
                >
                  Review
                </button>,
              ],
            };
          })}
      />
      <Card
        key={id + JSON.stringify(selected?.restriction)}
        title="Flag a customer"
        hint="Record a reason for every restriction."
        cancel="/customers"
        submit="Confirm flag"
        onSave={(values) => {
          if (!selected) return 'Select a customer.';
          setPending(values);
        }}
      >
        <Field
          label="Customer ID"
          id="restriction"
          options={customers.map((u) => ({
            label: u.cid + ' · ' + u.name,
            value: u.cid,
          }))}
          value={id}
          onChange={(e) => setId(e.target.value)}
        />
        <Field
          label="Reason"
          name="reason"
          placeholder="Enter the reason for restriction"
          defaultValue={selected?.restriction?.reason}
        />
        <Field
          label="Status"
          name="status"
          options={['Flagged', 'Blocked']}
          defaultValue={selected?.restriction?.status}
        />
        {selected?.restriction && (
          <Button
            type="button"
            secondary
            onClick={() => setPending({ remove: true })}
          >
            Remove restriction
          </Button>
        )}
      </Card>
      {pending && (
        <Confirm
          title={
            pending.remove ? 'Remove restriction?' : 'Confirm restriction?'
          }
          close={() => setPending(null)}
          onConfirm={apply}
        >
          {selected.name} · {pending.reason || selected.restriction?.reason}
        </Confirm>
      )}
    </>
  );
}
