import { Link } from 'react-router-dom';
import './NotFound.css';

export const NotFound = () => (
  <div className="not-found">
    <h1>Page not found</h1>
    <p>There is nothing at this address.</p>
    <Link to="/">Go to the home page</Link>
  </div>
);
