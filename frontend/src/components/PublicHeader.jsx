import Brand from '../rentora/Brand';
import { NavLink } from 'react-router-dom';
import { useRental } from '../rentora/context';
import { Button } from '../rentora/UI';
export default function PublicHeader() {
  const { user, home, logout } = useRental();
  return (
    <header className="r-public-head">
      <Brand />
      <nav aria-label="Main">
        <NavLink to="/">Home</NavLink>
        <NavLink to="/search">Vehicles</NavLink>
        <NavLink to="/about">About us</NavLink>
        <NavLink to="/contact">Contact us</NavLink>
      </nav>
      <div>
        {user ? (
          <>
            <Button to={home}>{user.cid ? 'My profile' : 'Dashboard'}</Button>
            <Button secondary onClick={logout}>
              Sign out
            </Button>
          </>
        ) : (
          <>
            <Button secondary to="/login">
              Sign in
            </Button>
            <Button to="/register">Register</Button>
          </>
        )}
      </div>
    </header>
  );
}
