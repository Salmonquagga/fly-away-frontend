import { type FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getApiError } from '../api/api';
import Message from '../components/Message';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Completa el email y la contraseña.');
      return;
    }

    setLoading(true);
    try {
      await login({ email: email.trim(), password: password.trim() });
      navigate('/');
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="auth-card">
      <div className="eyebrow">Bienvenido de vuelta</div>
      <h1>Iniciar sesión</h1>
      <p>Ingresa para reservar vuelos y revisar tus reservas.</p>

      {error && <Message type="error">{error}</Message>}

      <form onSubmit={handleSubmit} className="form">
        <label>
          Email
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="adriana@gmail.com" />
        </label>

        <label>
          Contraseña
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password1" />
        </label>

        <button className="btn btn-primary" type="submit" disabled={loading}>
          {loading ? 'Ingresando...' : 'Ingresar'}
        </button>
      </form>

      <p className="small-text">¿No tienes cuenta? <Link to="/register">Regístrate aquí</Link></p>
    </section>
  );
}
