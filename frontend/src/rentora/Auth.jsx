import Brand from './Brand';
import { useState } from 'react';
import { Link, useLocation, useNavigate, Navigate } from 'react-router-dom';
import { useRental } from './context';
import { account, credentials, replace, stamp } from './model';
import { Field, Form } from './UI';
const info = {
  login: ['Welcome back', 'Sign in to manage your rentals.', 'Sign in'],
  register: [
    'Create your account',
    'Start renting in just a few steps.',
    'Create account',
  ],
  forgot: [
    'Forgot password?',
    'Enter the email address linked to your account.',
    'Request reset link',
  ],
  reset: [
    'Reset password',
    'Choose a new password for your account.',
    'Reset password',
  ],
  change: [
    'Change password',
    'Enter your current password and choose a new one.',
    'Save password',
  ],
};
export default function Auth({ mode }) {
  const { db, user, login, save, notify, home } = useRental();
  const { search, state } = useLocation();
  const navigate = useNavigate();
  const [link, setLink] = useState('');
  const [demo, setDemo] = useState({ name: '', key: 0 });
  const [title, subtitle, submit] = info[mode];
  const register = mode === 'register',
    change = mode === 'change',
    forgot = mode === 'forgot',
    signIn = mode === 'login';
  if (change && !user) return <Navigate to="/login" replace />;
  if (user && !change) return <Navigate to={home} replace />;
  async function handle({
    name,
    email = '',
    phone,
    password,
    confirmPassword,
    currentPassword,
  }) {
    email = email.toLowerCase();
    const matches = db.users.filter(
      (u) => u.email === email || (signIn && u.email.split('@')[0] === email),
    );
    if (matches.length > 1) return 'Use your full email address to sign in.';
    const found = matches[0];
    if (forgot) {
      if (!found || found.status !== 'Active')
        return 'No active demo account uses that email.';
      const token = crypto.randomUUID();
      sessionStorage.setItem(
        'rentora.reset',
        JSON.stringify({ token, id: found.id, expires: Date.now() + 900000 }),
      );
      setLink('/reset?token=' + token);
      return;
    }
    if (signIn) {
      if (
        !found ||
        found.status !== 'Active' ||
        (await credentials(password, found.salt)).hash !== found.hash
      )
        return 'Incorrect login details or inactive account.';
      if (
        save(
          { users: replace(db.users, { ...found, last: stamp() }) },
          'Authentication',
          'Signed in',
          found.id,
          found.name,
        )
      )
        login(found, state?.from);
      return;
    }
    if (!password.trim()) return 'Enter a password with more than spaces.';
    if (password !== confirmPassword) return 'Passwords do not match.';
    if (register) {
      if (found)
        return 'This email is already registered. Sign in or reset your password.';
      const person = account(db, {
        name,
        email,
        phone,
        role: 'Customer',
        ...(await credentials(password)),
      });
      if (
        save(
          { users: [...db.users, person] },
          'Authentication',
          'Account registered',
          person.id,
          name,
        )
      )
        login(person);
      return;
    }
    const request = JSON.parse(sessionStorage.getItem('rentora.reset'));
    if (
      !change &&
      (!request ||
        request.token !== new URLSearchParams(search).get('token') ||
        request.expires < Date.now())
    )
      return 'This link is invalid or expired. Request a new one.';
    const person = change ? user : db.users.find((u) => u.id === request.id);
    if (
      change &&
      (await credentials(currentPassword, user.salt)).hash !== user.hash
    )
      return 'Current password is incorrect.';
    if (
      save(
        {
          users: replace(db.users, {
            ...person,
            ...(await credentials(password)),
          }),
        },
        'Authentication',
        'Password changed',
        person.id,
        person.name,
      )
    ) {
      sessionStorage.removeItem('rentora.reset');
      notify('Password updated.');
      navigate(change ? home : '/login', { replace: true });
    }
  }
  return (
    <main className="r-auth">
      <aside>
        <Brand />
        <div>
          <h1>
            Your next journey
            <br />
            starts here.
          </h1>
          <p>Manage your profile, documents and rental history.</p>
        </div>
        <small>RENTORA / SRI LANKA</small>
      </aside>
      <section>
        <div className="r-card r-login">
          <h2>{title}</h2>
          <p>{subtitle}</p>
          {link ? (
            <p role="status">
              Demo mode · No email sent. <Link to={link}>Open reset link</Link>{' '}
              within 15 minutes in this tab.
            </p>
          ) : (
            <Form key={demo.key} onSave={handle} submit={submit}>
              {register && (
                <Field
                  label="Full name"
                  name="name"
                  placeholder="Enter full name"
                  autoComplete="name"
                />
              )}
              {(signIn || forgot || register) && (
                <Field
                  label={signIn ? 'Email or username' : 'Email address'}
                  name="email"
                  type={signIn ? 'text' : 'email'}
                  placeholder="name@example.com"
                  autoComplete="username"
                  defaultValue={
                    signIn && demo.name ? demo.name + '@example.com' : undefined
                  }
                />
              )}
              {register && (
                <Field
                  label="Phone number"
                  name="phone"
                  type="tel"
                  placeholder="Enter phone number"
                  autoComplete="tel"
                />
              )}
              {change && (
                <Field
                  name="currentPassword"
                  label="Current password"
                  type="password"
                  autoComplete="current-password"
                />
              )}
              {!forgot && (
                <Field
                  name="password"
                  type="password"
                  label={signIn || register ? 'Password' : 'New password'}
                  minLength={signIn ? 1 : 8}
                  defaultValue={signIn && demo.name ? 'Rentora123!' : undefined}
                  autoComplete={signIn ? 'current-password' : 'new-password'}
                  placeholder={
                    signIn
                      ? 'Enter password'
                      : 'Create a password (8+ characters)'
                  }
                />
              )}
              {!signIn && !forgot && (
                <Field
                  label="Confirm password"
                  type="password"
                  name="confirmPassword"
                  placeholder="Confirm password"
                  autoComplete="new-password"
                />
              )}
            </Form>
          )}
          <div className="r-links">
            {signIn ? (
              <>
                <Link to="/forgot">Forgot password?</Link>
                <Link to="/register">Create an account</Link>
              </>
            ) : change ? (
              <Link to={home}>Cancel</Link>
            ) : (
              <>
                {register && 'Already have an account? '}
                <Link to="/login">Sign in</Link>
                {mode === 'reset' && (
                  <Link to="/forgot">Request another link</Link>
                )}
              </>
            )}
          </div>
          {signIn && (
            <details className="rt-demo">
              <summary>Try a demo account</summary>
              <p>
                Use sample data only. Select a role to fill in the login form.
              </p>
              <div>
                {[
                  ['Admin', 'nimal'],
                  ['Staff', 'amaya'],
                  ['Customer', 'kavindu'],
                ].map(([role, name]) => (
                  <button
                    type="button"
                    key={role}
                    onClick={(e) => {
                      const card = e.currentTarget.closest('.r-login');
                      setDemo({ name, key: demo.key + 1 });
                      requestAnimationFrame(() => {
                        const form = card.querySelector('form');
                        if (form) {
                          form.querySelector('.r-actions button').focus();
                        }
                      });
                    }}
                  >
                    {role}
                  </button>
                ))}
              </div>
            </details>
          )}
          {register && (
            <p className="rt-help">
              Local demo · Use a sample email and a test password.
            </p>
          )}
        </div>
      </section>
    </main>
  );
}
