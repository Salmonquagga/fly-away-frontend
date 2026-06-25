import { type FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getApiError } from '../api/api';
import { registerUser } from '../api/services';
import Message from '../components/Message';

function capitalizeName(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return trimmed;
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', firstName: '', lastName: '', password: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  function updateField(field: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function validateForm() {
    const email = form.email.trim();
    const firstName = capitalizeName(form.firstName);
    const lastName = capitalizeName(form.lastName);
    const password = form.password.trim();

    if (!email || !firstName || !lastName || !password) {
      return 'Completa todos los campos antes de registrarte.';
    }

    if (!email.includes('@')) {
      return 'Ingresa un correo válido.';
    }

    if (password.length < 8) {
      return 'La contraseña debe tener mínimo 8 caracteres.';
    }

    if (!/[A-Z]/.test(password) || !/[0-9]/.test(password)) {
      return 'La contraseña debe incluir al menos una mayúscula y un número.';
    }

    return '';
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError('');
    setSuccess('');

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    const payload = {
      username: form.email.trim(),
      email: form.email.trim(),
      firstName: capitalizeName(form.firstName),
      lastName: capitalizeName(form.lastName),
      password: form.password.trim(),
    };

    setLoading(true);
    try {
      await registerUser(payload);
      setSuccess('Registro exitoso. Serás redirigido al login.');
      window.setTimeout(() => navigate('/login'), 1000);
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="auth-card">
      <div className="eyebrow">Crear cuenta</div>
      <h1>Únete a Fly Away Travel</h1>
      <p>Regístrate para reservar vuelos y guardar tus reservas en este navegador.</p>

      {error && <Message type="error">{error}</Message>}
      {success && <Message type="success">{success}</Message>}

      <form onSubmit={handleSubmit} className="form">
        <label>
          Email
          <input type="email" value={form.email} onChange={(e) => updateField('email', e.target.value)} placeholder="adriana@gmail.com" />
        </label>

        <div className="two-columns">
          <label>
            Nombre
            <input value={form.firstName} onChange={(e) => updateField('firstName', e.target.value)} placeholder="Adri" />
          </label>

          <label>
            Apellido
            <input value={form.lastName} onChange={(e) => updateField('lastName', e.target.value)} placeholder="Matumay" />
          </label>
        </div>

        <label>
          Contraseña
          <input type="password" value={form.password} onChange={(e) => updateField('password', e.target.value)} placeholder="Password1" />
          <span className="hint">Mínimo 8 caracteres, una mayúscula y un número.</span>
        </label>

        <button className="btn btn-primary" type="submit" disabled={loading}>
          {loading ? 'Registrando...' : 'Registrarme'}
        </button>
      </form>

      <p className="small-text">¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link></p>
    </section>
  );
}
