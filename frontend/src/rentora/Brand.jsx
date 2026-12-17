import { Route } from 'lucide-react';
import { Link } from 'react-router-dom';
export default function Brand() {
  return (
    <Link className="rt-brand" to="/" aria-label="Rentora home">
      <span>
        <Route size={22} strokeWidth={2.4} aria-hidden="true" />
      </span>
      Rentora
    </Link>
  );
}
