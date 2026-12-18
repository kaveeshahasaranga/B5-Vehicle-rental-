import { Link } from 'react-router-dom';
import { useRental } from '../rentora/context';
export default function PublicFooter() {
  const { db } = useRental();
  return (
    <footer className="r-footer">
      <div>
        <section>
          <strong>Rentora</strong>
          <p>Simple, secure vehicle rental.</p>
        </section>
        <section>
          QUICK LINKS
          <nav>
            <Link to="/">Home</Link>
            <Link to="/about">About us</Link>
            <Link to="/contact">Contact us</Link>
          </nav>
        </section>
        <section>
          CONTACT
          <p>
            <a href={'mailto:' + db.business.email}>{db.business.email}</a>
          </p>
        </section>
        <small>© 2026 Rentora. All rights reserved.</small>
      </div>
    </footer>
  );
}
