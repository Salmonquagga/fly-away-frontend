import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { isAuthenticated, logout, user } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <header className="navbar">
      <Link to="/" className="brand" aria-label="Fly Away Travel">
        <span className="brand-icon">FA</span>
        <span>Fly Away Travel</span>
      </Link>

      <nav className="nav-links" aria-label="Navegación principal">
        <NavLink to="/">Búsqueda</NavLink>
        {isAuthenticated && <NavLink to="/my-bookings">Mis reservas</NavLink>}
        {!isAuthenticated && <NavLink to="/register">Registro</NavLink>}
        {!isAuthenticated && <NavLink to="/login">Login</NavLink>}
      </nav>

      <div className="nav-user">
        {isAuthenticated ? (
          <>
            <span className="user-pill">{user?.username ?? 'Usuario'}</span>
            <button className="btn btn-outline" onClick={handleLogout}>Cerrar sesión</button>
          </>
        ) : (
          <span className="user-pill muted">Invitado</span>
        )}
      </div>
    </header>
  );
}
