import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { seed } from './seed';
import { RentalContext } from './context';
import { allowed, stamp, scheduledInbox } from './model';
const key = 'rentora.frontend.v1';
export default function Store({ children }) {
  const [db, setDb] = useState(
    () => JSON.parse(localStorage.getItem(key)) || seed,
  );
  const [uid, setUid] = useState(() => sessionStorage.getItem(key));
  const [notice, setNotice] = useState('');
  const navigate = useNavigate();
  const user = db.users.find((u) => u.id === uid && u.status === 'Active');
  const can = (...args) => allowed(db, user, ...args);
  const home = user?.cid ? '/profile' : '/dashboard';
  useEffect(() => {
    function sync(event) {
      if (event.key !== key && event.key !== null) return;
      const snapshot = event.newValue ? JSON.parse(event.newValue) : seed;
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
    // A different tab could have changed the records during hashing or file I/O.
    const saved = localStorage.getItem(key);
    if (saved && saved !== JSON.stringify(db)) {
      setDb(JSON.parse(saved));
      setNotice(
        'Data changed in another tab. Check your entries and try again.',
      );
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
