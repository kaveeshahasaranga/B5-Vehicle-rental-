import { Eye, EyeOff, Search, Download, SearchX, X } from 'lucide-react';
import {
  useState,
  useEffect,
  useRef,
  useId,
  createContext,
  useContext,
} from 'react';
import { Link } from 'react-router-dom';
import { csv, validPhone } from './model';
const Issues = createContext({});
export function Button({ to, secondary, className = '', children, ...props }) {
  const styles = 'r-btn ' + (secondary ? 'sub ' : '') + className;
  return to ? (
    <Link className={styles} to={to} {...props}>
      {children}
    </Link>
  ) : (
    <button className={styles} {...props}>
      {children}
    </button>
  );
}
export function Field({
  label,
  name,
  type = 'text',
  options,
  wide,
  required = true,
  ...props
}) {
  const id = useId();
  const [revealed, reveal] = useState(false);
  const error = useContext(Issues)[name];
  const attrs = {
    name,
    required,
    ...props,
    id: props.id || id,
    'aria-invalid': error ? 'true' : undefined,
    'aria-describedby': error ? id + '-error' : undefined,
  };
  const password = type === 'password';
  const control = options ? (
    <select {...attrs}>
      {options.map((o) => (
        <option key={o.value ?? o} value={o.value ?? o}>
          {o.label ?? o}
        </option>
      ))}
    </select>
  ) : type === 'textarea' ? (
    <textarea rows="3" {...attrs} />
  ) : (
    <input type={password && revealed ? 'text' : type} {...attrs} />
  );
  return (
    <div className={'r-field ' + (wide ? 'wide' : '')}>
      <label htmlFor={attrs.id}>{label}</label>
      {password ? (
        <div className="rt-password">
          {control}
          <button
            type="button"
            aria-label={(revealed ? 'Hide ' : 'Show ') + label.toLowerCase()}
            aria-controls={attrs.id}
            onClick={() => reveal(!revealed)}
          >
            {revealed ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
      ) : (
        control
      )}
      {error && (
        <span className="rt-issue" id={id + '-error'}>
          {error}
        </span>
      )}
    </div>
  );
}
function problems(form) {
  const errors = {};
  for (const el of form.elements) {
    if (!el.name || el.disabled || el.readOnly || el.type === 'file') continue;
    const label = el.labels?.[0]?.textContent || 'This field';
    const text = el.value.trim();
    if (el.required && !text) errors[el.name] = label + ' is required.';
    else if (text && el.type === 'tel' && !validPhone(text))
      errors[el.name] = 'Enter 7 to 15 digits, including the area code.';
    else if (text && el.type === 'email' && !el.validity.valid)
      errors[el.name] = 'Enter an email such as name@example.com.';
    else if (el.minLength > 0 && el.value.length < el.minLength)
      errors[el.name] = 'Use at least ' + el.minLength + ' characters.';
    else if (!el.validity.valid)
      errors[el.name] = el.validationMessage || 'Check this value.';
    else if (
      el.name === 'confirmPassword' &&
      form.elements.password.value !== el.value
    )
      errors[el.name] = 'Passwords do not match.';
  }
  return errors;
}
export function Form({
  onSave,
  children,
  className = '',
  submit,
  cancel,
  disabled,
}) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [issues, setIssues] = useState({});
  const alert = useRef(null);
  useEffect(() => {
    if (error) alert.current?.focus();
  }, [error]);
  async function handle(event) {
    event.preventDefault();
    if (busy) return;
    const found = problems(event.currentTarget);
    setIssues(found);
    setError('');
    const first = Object.keys(found)[0];
    if (first) {
      const target = event.currentTarget.elements.namedItem(first);
      requestAnimationFrame(() => target?.focus());
      return;
    }
    const data = new FormData(event.currentTarget);
    const values = Object.fromEntries(
      [...data].map(([k, v]) => [
        k,
        typeof v === 'string' && !k.toLowerCase().includes('password')
          ? v.trim()
          : v,
      ]),
    );
    setBusy(true);
    try {
      const message = await onSave(values);
      if (typeof message === 'string') setError(message);
    } catch (e) {
      setError(e.message || 'Please try again.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <form
      noValidate
      className={className}
      onSubmit={handle}
      onChange={(e) => {
        if (error) setError('');
        const name = e.target.name;
        if (issues[name]) {
          const next = { ...issues };
          delete next[name];
          setIssues(next);
        }
      }}
    >
      <Issues.Provider value={issues}>{children}</Issues.Provider>
      {error && (
        <p role="alert" className="r-error" tabIndex={-1} ref={alert}>
          {error}
        </p>
      )}
      {submit && (
        <div className="r-actions">
          {cancel && (
            <Button
              secondary
              type="button"
              {...(typeof cancel === 'string'
                ? { to: cancel }
                : { onClick: cancel })}
            >
              Cancel
            </Button>
          )}
          <Button disabled={busy || disabled}>
            {busy ? 'Saving…' : submit}
          </Button>
        </div>
      )}
    </form>
  );
}
export function Card({ title, hint, children, ...props }) {
  return (
    <Form className="r-card r-editor" {...props}>
      <h2>{title}</h2>
      {hint && <p>{hint}</p>}
      <div className="r-grid">{children}</div>
    </Form>
  );
}
export function Modal({ title, close, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const trigger = document.activeElement;
    const dialog = ref.current;
    dialog.showModal();
    dialog.querySelector('input:not([readonly]),select,textarea')?.focus();
    return () => {
      dialog.close();
      if (trigger?.isConnected) trigger.focus();
    };
  }, []);
  return (
    <dialog ref={ref} aria-label={title} onCancel={close} className="r-dialog">
      <div className="r-row">
        <h2>{title}</h2>
        <button type="button" aria-label="Close" onClick={close}>
          <X size={20} />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export function Confirm({ title, children, onConfirm, close }) {
  return (
    <Modal title={title} close={close}>
      <p>{children}</p>
      <div className="r-actions">
        <Button secondary onClick={close}>
          Cancel
        </Button>
        <Button onClick={onConfirm}>Confirm</Button>
      </div>
    </Modal>
  );
}
export function Status({ children }) {
  const color = [
    'Active',
    'Approved',
    'Verified',
    'Completed',
    'Success',
    'Sent',
    'Eligible to rent',
  ].includes(children)
    ? 'green'
    : ['Pending', 'Flagged', 'Queued', 'Scheduled'].includes(children)
      ? 'amber'
      : [
            'Blocked',
            'Restricted',
            'Inactive',
            'Rejected',
            'License expired',
          ].includes(children)
        ? 'red'
        : 'muted';
  return <span className={'r-status ' + color}>{children}</span>;
}
export function Table({
  columns,
  rows,
  search,
  filter,
  action,
  download,
  extra,
  empty = 'No matching records.',
  size = 6,
  initialFilter = '',
}) {
  const [q, setQ] = useState(''),
    [choice, setChoice] = useState(initialFilter),
    [page, setPage] = useState(1);
  const data = rows.filter(
    ({ values }) =>
      values.join(' ').toLowerCase().includes(q.toLowerCase().trim()) &&
      (!choice || String(values[filter]) === choice),
  );
  function clear() {
    setChoice('');
    setQ('');
    setPage(1);
  }
  const filtered = !!choice || !!q;
  const last = Math.max(1, Math.ceil(data.length / size)),
    current = Math.min(page, last),
    start = (current - 1) * size;
  function exportData() {
    const values = data.map((row) => row.values);
    const link = document.createElement('a');
    link.href = URL.createObjectURL(
      new Blob([csv([columns.slice(0, values[0].length), ...values])], {
        type: 'text/csv;charset=utf-8',
      }),
    );
    link.download = download + '.csv';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }
  return (
    <>
      {(search || action || extra) && (
        <div className="r-tools">
          {search && (
            <div className="rt-search">
              <Search size={17} />
              <input
                type="search"
                placeholder={search}
                aria-label={search}
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setPage(1);
                }}
              />
            </div>
          )}
          {filter != null && (
            <select
              value={choice}
              aria-label={'Filter by ' + columns[filter]}
              onChange={(e) => {
                setChoice(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All · {columns[filter]}</option>
              {[
                ...new Set([
                  ...rows.map((r) => r.values[filter]),
                  ...(choice ? [choice] : []),
                ]),
              ].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          )}
          {filtered && (
            <button className="rt-clear" onClick={clear}>
              Clear filters
            </button>
          )}
          {extra}
          <div className="r-push">
            {download ? (
              <Button disabled={!data.length} onClick={exportData}>
                <Download size={16} />
                {action || 'Export history'}
              </Button>
            ) : (
              action
            )}
          </div>
        </div>
      )}
      <div className="r-card r-table">
        <div className="r-scroll">
          <table
            role="table"
            aria-label={
              search?.replace(/^Search /, '').replace('…', '') ||
              columns.join(', ')
            }
          >
            <thead role="rowgroup">
              <tr role="row">
                {columns.map((c) => (
                  <th role="columnheader" key={c} scope="col">
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody role="rowgroup">
              {data
                .slice(start, start + size)
                .map(({ values, cells = values }, i) => (
                  <tr key={i} role="row">
                    {cells.map((c, j) => (
                      <td role="cell" key={j} data-label={columns[j]}>
                        {typeof c === 'string' &&
                        ['Status', 'Result', 'Verification'].includes(
                          columns[j],
                        ) ? (
                          <Status>{c}</Status>
                        ) : (
                          c
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              {!data.length && (
                <tr role="row">
                  <td colSpan={columns.length}>
                    <div className="rt-empty">
                      <SearchX size={25} />
                      {filtered ? 'No records match your filters.' : empty}
                      {filtered && (
                        <button onClick={clear}>Show all records</button>
                      )}
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="r-row r-pages">
          <span role="status">
            Showing {data.length ? start + 1 : 0}–
            {Math.min(start + size, data.length)} of {data.length} records
          </span>
          <div>
            <button
              disabled={current === 1}
              onClick={() => setPage(current - 1)}
            >
              Previous
            </button>{' '}
            {current}{' '}
            <button
              disabled={current === last}
              onClick={() => setPage(current + 1)}
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
