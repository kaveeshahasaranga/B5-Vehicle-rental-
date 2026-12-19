import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Menu,
  X,
  LayoutDashboard,
  Users,
  ShieldCheck,
  Contact,
  Files,
  Bell,
  ScrollText,
  Settings,
  Car,
  UserRound,
  FileUp,
  History,
  Search,
  LogOut,
  KeyRound,
  ChevronRight,
  Wallet,
  CreditCard,
  FileText,
  Percent,
  TrendingUp,
} from 'lucide-react';
import { useRental } from './context';
import Brand from './Brand';
import { Confirm } from './UI';
import { inboxFor } from './model';
const nav = [
  ['Overview', 'dashboard', LayoutDashboard, 'Workspace'],
  ['Users & staff', 'users', Users, 'Staff accounts'],
  ['Roles & permissions', 'roles', ShieldCheck, 'Access'],
  ['Customers', 'customers', Contact, 'Customers'],
  ['Documents', 'documents', Files, 'Documents'],
  ['Reservations', 'bookings', History, 'Bookings'],
  ['Fleet management', 'fleet', Car, 'Fleet', 'Manage'],
  ['Financial dashboard', 'finance', Wallet, 'Finance', 'View'],
  ['Deposits', 'deposits', CreditCard, 'Finance', 'View'],
  ['Transactions', 'transactions', FileText, 'Finance', 'View'],
  ['Quotations', 'quotations', FileText, 'Finance', 'View'],
  ['Invoices', 'invoices', FileText, 'Finance', 'View'],
  ['Promotions', 'promotions', Percent, 'Finance', 'View'],
  ['Reports', 'reports', TrendingUp, 'Finance', 'View'],
  ['Notifications', 'notifications', Bell, 'Notifications'],
  ['Audit logs', 'audit', ScrollText, 'Audit logs'],
  ['Settings', 'settings', Settings, 'System settings'],
];
const personal = [
  ['My profile', 'profile', UserRound],
  ['Upload documents', 'profile/upload', FileUp],
  ['My bookings', 'my-bookings', Car],
  ['Rental history', 'profile/history', History],
  ['Notifications', 'notifications', Bell],
  ['Browse vehicles', 'search', Search],
];
export default function Workspace({ title, hint, section, children }) {
  const { user, db, can, logout, home } = useRental();
  const drawer = useRef(null);
  const [confirm, setConfirm] = useState(false);
  const links = user.cid
    ? personal
    : nav.filter(([, , , area, action]) => can(area, action));
  const unread = inboxFor(db, user).filter(
    (m) => !m.readBy?.includes(user.id),
  ).length;
  const pending = db.users.filter(
    (u) => u.document?.status === 'Pending',
  ).length;
  const label = links.find(([, path]) => path === section)?.[0];
  useEffect(() => {
    if (!window.matchMedia) return;
    const media = window.matchMedia('(min-width:901px)');
    function close() {
      if (media.matches) drawer.current?.close();
    }
    media.addEventListener('change', close);
    return () => media.removeEventListener('change', close);
  }, []);
  function navigation(mobile) {
    return (
      <aside className="r-side">
        <div className="r-row">
          <Brand />
          {mobile && (
            <button
              className="rt-icon"
              type="button"
              aria-label="Close menu"
              onClick={() => drawer.current.close()}
            >
              <X size={21} />
            </button>
          )}
        </div>
        <small>{user.cid ? 'MY ACCOUNT' : 'WORKSPACE'}</small>
        <nav aria-label="Workspace">
          {links.map(([name, path, Icon]) => (
            <Link
              key={path}
              aria-current={section === path ? 'page' : undefined}
              className={section === path ? 'selected' : ''}
              to={'/' + path}
              onClick={() => drawer.current?.close()}
            >
              <Icon size={18} strokeWidth={1.8} />
              {name}
              {path === 'documents' && pending > 0 && (
                <span aria-label={pending + ' pending'}>{pending}</span>
              )}
            </Link>
          ))}
        </nav>
        <div className="r-account">
          <div>
            <strong>{user.name}</strong>
            <small>{user.role}</small>
          </div>
          <Link to="/change">
            <KeyRound size={16} />
            Change password
          </Link>
          <button
            onClick={() => {
              drawer.current?.close();
              setConfirm(true);
            }}
          >
            <LogOut size={16} />
            Sign out
          </button>
        </div>
      </aside>
    );
  }
  return (
    <div className="r-work">
      {navigation(false)}
      <dialog
        className="rt-drawer"
        aria-label="Navigation"
        ref={drawer}
        onClick={(e) => {
          if (e.target === drawer.current) drawer.current.close();
        }}
      >
        {navigation(true)}
      </dialog>
      <div className="r-body">
        <header>
          <button
            type="button"
            className="r-menu rt-icon"
            aria-label="Open menu"
            aria-haspopup="dialog"
            onClick={() => drawer.current.showModal()}
          >
            <Menu size={22} />
          </button>
          <nav className="rt-crumbs" aria-label="Breadcrumb">
            <Link to={home}>{user.cid ? 'Account' : 'Workspace'}</Link>
            {label && (
              <>
                <ChevronRight size={15} />
                <Link to={'/' + section}>{label}</Link>
              </>
            )}
          </nav>
          {(user.cid || can('Notifications')) && (
            <Link
              className="rt-icon rt-bell"
              aria-label={'Notifications, ' + unread + ' unread'}
              to="/notifications"
            >
              <Bell size={20} />
              {unread > 0 && <i />}
            </Link>
          )}
          <Link
            className="r-avatar"
            title="Change password"
            aria-label="Change password"
            to="/change"
          >
            {user.name
              .split(' ')
              .filter(Boolean)
              .slice(0, 2)
              .map((n) => n[0])
              .join('')
              .toUpperCase()}
          </Link>
        </header>
        <main>
          <div className="r-page-title">
            <h1>{title}</h1>
            <p>{hint}</p>
          </div>
          {children}
        </main>
      </div>
      {confirm && (
        <Confirm
          title="Sign out?"
          onConfirm={logout}
          close={() => setConfirm(false)}
        >
          End your Rentora session on this device?
        </Confirm>
      )}
    </div>
  );
}
