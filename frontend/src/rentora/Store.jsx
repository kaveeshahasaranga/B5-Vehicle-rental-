import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { seed } from './seed';
import { RentalContext } from './context';
import { grants, allowed, stamp, scheduledInbox } from './model';
import { fleetApi } from '../api/fleetApi';
import { initialVehicles } from '../data/vehiclesData';
import { initialServiceRecords } from '../data/maintenanceData';

const key = 'rentora.frontend.v1';

function loadRecords(raw) {
  const data = raw ? JSON.parse(raw) : seed;
  if (data.reservations) return data;
  let previous = [];
  try {
    const old = JSON.parse(localStorage.getItem('binodya_reservations_v1'));
    if (Array.isArray(old)) previous = old.filter((r) => r?.id && r.customer);
  } catch {
    /* Ignore unreadable legacy records. */
  }
  return {
    ...data,
    reservations: previous,
    roles: data.roles.map((role) =>
      role.name === 'Admin'
        ? {
            ...role,
            permissions: {
              ...grants,
              ...role.permissions,
              Bookings: grants.Bookings,
            },
          }
        : role.name === 'Staff' && role.permissions.Bookings?.includes('View')
          ? {
              ...role,
              permissions: {
                ...role.permissions,
                Bookings: ['View', 'Manage'],
              },
            }
          : role,
    ),
  };
}

export default function Store({ children }) {
  const [db, setDb] = useState(() => loadRecords(localStorage.getItem(key)));
  const [uid, setUid] = useState(() => sessionStorage.getItem(key));
  const [notice, setNotice] = useState('');
  const navigate = useNavigate();
  const user = db.users.find((u) => u.id === uid && u.status === 'Active');
  const can = (...args) => allowed(db, user, ...args);
  const home = user?.cid ? '/profile' : '/dashboard';

  useEffect(() => {
    let active = true;
    async function hydrateFleetFromBackend() {
      try {
        const [apiVehicles, apiCategories, apiAddOns, apiRecords] = await Promise.all([
          fleetApi.getVehicles(),
          fleetApi.getCategories(),
          fleetApi.getAddOns(),
          fleetApi.getMaintenance(),
        ]);

        const vehicles =
          apiVehicles.length > 0
            ? apiVehicles
            : await fleetApi.syncVehicles(db.vehicles || initialVehicles);

        const serviceRecords =
          apiRecords.length > 0
            ? apiRecords
            : await fleetApi.syncMaintenance(db.serviceRecords || initialServiceRecords);

        if (!active) return;
        setDb((prev) => {
          const next = {
            ...prev,
            vehicles,
            serviceRecords,
            ...(apiCategories.length > 0 && { categories: apiCategories }),
            ...(apiAddOns.length > 0 && { addOns: apiAddOns }),
          };
          localStorage.setItem(key, JSON.stringify(next));
          return next;
        });
      } catch (err) {
        console.warn('Backend sync skipped (using local fallback):', err.message);
      }
    }
    hydrateFleetFromBackend();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    function sync(event) {
      if (event.key !== key && event.key !== null) return;
      const snapshot = loadRecords(event.newValue);
      if (
        !event.newValue ||
        !snapshot.users.some(
          (u) => u.id === sessionStorage.getItem(key) && u.status === 'Active',
        )
      ) {
        sessionStorage.removeItem(key);
        setUid(null);
      }
      setDb(snapshot);
    }
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);

  useEffect(() => {
    let timer;
    function checkDelivery() {
      clearTimeout(timer);
      const now = Date.now();
      const { messages, nextDue } = scheduledInbox(db.messages, now);
      if (messages !== db.messages) {
        const next = { ...db, messages };
        try {
          localStorage.setItem(key, JSON.stringify(next));
        } catch {
          setNotice('Local inbox changes could not be stored.');
        }
        setDb(next);
      } else if (Number.isFinite(nextDue)) {
        timer = setTimeout(checkDelivery, Math.min(nextDue - now, 2147483647));
      }
    }
    timer = setTimeout(checkDelivery, 0);
    window.addEventListener('focus', checkDelivery);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('focus', checkDelivery);
    };
  }, [db]);

  useEffect(() => {
    if (notice) {
      const timer = setTimeout(() => setNotice(''), 4200);
      return () => clearTimeout(timer);
    }
  }, [notice]);

  function save(patch, area, action, record, actor = user?.name || 'Visitor') {
    const saved = localStorage.getItem(key);
    if (saved && JSON.stringify(loadRecords(saved)) !== JSON.stringify(db)) {
      setDb(loadRecords(saved));
      setNotice('Data changed in another tab. Check your entries and try again.');
      return false;
    }
    const next = {
      ...db,
      ...patch,
      logs: [
        [
          stamp(),
          actor,
          area,
          action,
          record,
          user?.id || (area === 'Authentication' ? record : null),
        ],
        ...db.logs,
      ],
    };
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      setNotice('Storage full. Changes could not be saved.');
      return false;
    }
    setDb(next);

    if (patch.vehicles) {
      fleetApi.syncVehicles(patch.vehicles).catch((err) => console.error('Vehicle sync failed:', err));
    }
    if (patch.serviceRecords) {
      fleetApi.syncMaintenance(patch.serviceRecords).catch((err) => console.error('Maintenance sync failed:', err));
    }
    if (patch.categories) {
      fleetApi.syncCategories(patch.categories).catch((err) => console.error('Category sync failed:', err));
    }
    if (patch.addOns) {
      fleetApi.syncAddOns(patch.addOns).catch((err) => console.error('Add-on sync failed:', err));
    }

    return true;
  }

  function login(person, redirect) {
    sessionStorage.removeItem('rentora.reset');
    sessionStorage.setItem(key, person.id);
    setUid(person.id);
    navigate(redirect || (person.cid ? '/profile' : '/dashboard'), {
      replace: true,
    });
  }

  function logout() {
    save({}, 'Authentication', 'Signed out', uid);
    sessionStorage.removeItem(key);
    setUid(null);
    navigate('/login', { replace: true });
  }

  return (
    <RentalContext.Provider
      value={{ db, user, can, home, save, login, logout, notify: setNotice }}
    >
      {children}
      {notice && (
        <button role="status" className="r-toast" onClick={() => setNotice('')}>
          {notice}
        </button>
      )}
    </RentalContext.Provider>
  );
}
