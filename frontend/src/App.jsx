import { useEffect } from 'react';
import {
  HashRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
  matchPath,
  Link,
} from 'react-router-dom';
import Store from './rentora/Store';
import { useRental } from './rentora/context';
import Workspace from './rentora/Workspace';
import Auth from './rentora/Auth';
import Website from './rentora/Public';
import { Users, UserForm, Roles, Permissions } from './rentora/Accounts';
import { Customers, Customer, Restrictions } from './rentora/Customers';
import {
  Notifications,
  Compose,
  Logs,
  Settings,
  Branches,
  Dashboard,
} from './rentora/System';
import Bookings from './rentora/Bookings';
import Fleet from './Fleet';
import FinanceDashboard from './pages/FinanceDashboard';
import DepositManagement from './pages/DepositManagement';
import TransactionHistory from './pages/TransactionHistory';
import BookingQuotation from './pages/BookingQuotation';
import InvoiceManagement from './pages/InvoiceManagement';
import DiscountPromotionManagement from './pages/DiscountPromotionManagement';
import FinancialReports from './pages/FinancialReports';
import './rentora/styles.css';

const pages = [
  [
    'dashboard',
    'Admin Dashboard',
    'Welcome back, Administrator. Here is your rental overview.',
    <Dashboard />,
    'Workspace',
  ],
  [
    'users',
    'User List',
    'Manage accounts and their access.',
    <Users />,
    'Staff accounts',
  ],
  [
    'users/new',
    'Add / Edit Staff',
    'Create or update a staff account.',
    <UserForm />,
    'Staff accounts',
    'Create',
  ],
  [
    'users/:id/edit',
    'Add / Edit Staff',
    'Create or update a staff account.',
    <UserForm />,
    'Staff accounts',
    'Edit',
  ],
  [
    'users/:id',
    'User Details',
    'Review account information and status.',
    <UserForm detail />,
    'Staff accounts',
  ],
  [
    'roles',
    'Role Management',
    'Create and assign roles for your team.',
    <Roles />,
    'Access',
  ],
  [
    'permissions',
    'Permission Management',
    'Choose which functions each role can access.',
    <Permissions />,
    'Access',
    null,
    'roles',
  ],
  [
    'customers',
    'Customer Search',
    'Find a customer by name, email or ID.',
    <Customers />,
    'Customers',
  ],
  [
    'customers/new',
    'Add customer',
    'Create a customer account.',
    <UserForm customer />,
    'Customers',
    'Create',
  ],
  [
    'restrictions/:cid?',
    'Blacklist / Flag Management',
    'Review restrictions and record reasons.',
    <Restrictions />,
    'Customers',
    'Restrict',
    'customers',
  ],
  [
    'documents',
    'Documents',
    'Select a submission to review.',
    <Customers documents />,
    'Documents',
  ],
  [
    'documents/:cid',
    'Document Verification',
    'Review uploaded documents and confirm eligibility.',
    <Customer mode="review" />,
    'Documents',
  ],
  [
    'notifications',
    'Notification History',
    'Track messages sent to customers and staff.',
    <Notifications />,
    'Notifications',
  ],
  [
    'notifications/new',
    'Notification Management',
    'Create messages and configure notification settings.',
    <Compose />,
    'Notifications',
    'Create',
  ],
  [
    'audit',
    'Audit Log',
    'Review records of important system changes.',
    <Logs />,
    'Audit logs',
  ],
  [
    'activity',
    'Activity History',
    'See who did what and when.',
    <Logs activity />,
    'Audit logs',
    null,
    'audit',
  ],
  [
    'settings',
    'Business Settings',
    'Manage general business information.',
    <Settings />,
    'System settings',
  ],
  [
    'branches',
    'Branch Settings',
    'Manage locations, contacts and hours.',
    <Branches />,
    'System settings',
    null,
    'settings',
  ],
  [
    'policy',
    'Policy Configuration',
    'Maintain rental rules and customer eligibility requirements.',
    <Settings policy />,
    'System settings',
    null,
    'settings',
  ],
  [
    'bookings',
    'Reservations',
    'Manage customer reservations and rentals.',
    <Bookings />,
    'Bookings',
  ],
  [
    'my-bookings',
    'My bookings',
    'Check requests, agreements and return dates.',
    <Bookings />,
    'Personal',
  ],
  [
    'reserve',
    'New reservation',
    'Choose a vehicle and confirm your trip.',
    <Bookings create />,
    'Reservation',
  ],
  ['fleet', 'Fleet', '', '', 'Fleet', 'Manage'],
  [
    'finance',
    'Financial Dashboard',
    'Overview of deposits, payments and outstanding balances.',
    <FinanceDashboard />,
    'Finance',
    'View',
  ],
  [
    'deposits',
    'Deposit Management',
    'Collect, track, deduct and refund security deposits.',
    <DepositManagement />,
    'Finance',
    'View',
  ],
  [
    'transactions',
    'Transaction History',
    'View all deposit and payment transactions.',
    <TransactionHistory />,
    'Finance',
    'View',
  ],
  [
    'quotations',
    'Booking Quotation',
    'Generate rental quotations with rates, discounts and deposit.',
    <BookingQuotation />,
    'Finance',
    'View',
  ],
  [
    'invoices',
    'Invoice Management',
    'View, track and record payments against invoices.',
    <InvoiceManagement />,
    'Finance',
    'View',
  ],
  [
    'promotions',
    'Discount & Promotion Management',
    'Create and manage promotional codes and discounts.',
    <DiscountPromotionManagement />,
    'Finance',
    'View',
  ],
  [
    'reports',
    'Financial Reports',
    'Rental income, deposits and exportable reports.',
    <FinancialReports />,
    'Finance',
    'View',
  ],
  ...['profile', 'customers/:cid'].flatMap((prefix) =>
    [
      [
        '',
        'Customer Profile',
        'View personal information and eligibility.',
        'Customers',
      ],
      [
        'edit',
        'Edit Profile',
        'Update contact and personal information.',
        'Customers',
        'Edit',
      ],
      [
        'upload',
        'Document Upload',
        'Submit the documents required to rent a vehicle.',
        'Documents',
        'Create',
      ],
      [
        'history',
        'Rental History',
        'Review previous vehicle bookings.',
        'Bookings',
      ],
    ].map(([mode, title, hint, area, action]) => [
      prefix + (mode ? '/' + mode : ''),
      title,
      hint,
      <Customer mode={mode} />,
      prefix === 'profile' ? 'Personal' : area,
      action,
      prefix === 'profile'
        ? mode && mode !== 'edit'
          ? 'profile/' + mode
          : 'profile'
        : 'customers',
    ]),
  ),
];
function Protected({ page }) {
  const [path, title, hint, content, area, action, section] = page;
  const { user, can, home } = useRental();
  const location = useLocation();
  if (!user)
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname + location.search }}
      />
    );
  const personalInbox = path === 'notifications' && user.cid;
  if (
    area === 'Reservation' &&
    !user.cid &&
    (!can('Bookings') || !can('Bookings', 'Manage'))
  )
    return <Navigate to={home} replace />;
  if (
    (area !== 'Reservation' &&
      !personalInbox &&
      !can(area, action || undefined)) ||
    (path.startsWith('customers/:cid') && !can('Customers'))
  )
    return <Navigate to={home} replace />;
  if (path === 'fleet') return <Fleet />;
  const staff = path === 'dashboard' && user.role !== 'Admin';
  return (
    <Workspace
      title={staff ? 'Staff Dashboard' : title}
      hint={
        staff
          ? 'Welcome back, ' + user.name + '.'
          : personalInbox
            ? 'Review your messages.'
            : hint
      }
      section={section || path.split('/')[0]}
    >
      {content}
    </Workspace>
  );
}
function Router() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
    const heading = document.querySelector(
      '.r-page-title h1, .r-login h2, main:not(.r-auth) h1',
    );
    const page = pages.find((p) => matchPath('/' + p[0], pathname));
    const label =
      pathname === '/'
        ? 'Vehicle rental in Sri Lanka'
        : heading?.textContent || page?.[1] || 'Vehicle rental';
    document.title = label + ' | Rentora';
    if (heading) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
  }, [pathname]);
  return (
    <Routes key={pathname}>
      {['', 'about', 'contact'].map((page) => (
        <Route key={page} path={'/' + page} element={<Website page={page} />} />
      ))}
      {['login', 'register', 'forgot', 'reset', 'change'].map((mode) => (
        <Route key={mode} path={'/' + mode} element={<Auth mode={mode} />} />
      ))}
      {pages.map((page) => (
        <Route
          key={page[0]}
          path={'/' + page[0]}
          element={<Protected page={page} />}
        />
      ))}
      {['search', 'rental'].map((path) => (
        <Route
          key={path}
          path={'/' + path}
          element={<Fleet publicPage={path} />}
        />
      ))}
      <Route
        path="*"
        element={
          <main className="r-info">
            <h1>Page not found</h1>
            <Link to="/">Return home</Link>
          </main>
        }
      />
    </Routes>
  );
}
export default function App() {
  return (
    <HashRouter
      future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
    >
      <Store>
        <Router />
      </Store>
    </HashRouter>
  );
}
