import { type FormEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { bookFlight, searchFlights } from '../api/services';
import { getApiError } from '../api/api';
import Message from '../components/Message';
import { useAuth } from '../context/AuthContext';
import type { Flight } from '../types';

function getSavedFlights(): Flight[] {
  const raw = localStorage.getItem('bookingFlights');
  return raw ? JSON.parse(raw) : [];
}

function saveBookingFlight(flight: Flight) {
  const current = getSavedFlights();

  if (!current.some((item) => item.id === flight.id)) {
    localStorage.setItem('bookingFlights', JSON.stringify([...current, flight]));
  }
}

function toIsoFromDateTimeLocal(value: string): string | undefined {
  if (!value) return undefined;
  return new Date(value).toISOString();
}

function formatDate(value: string) {
  return new Date(value).toLocaleString();
}

function saveBookingId(id: number) {
  const raw = localStorage.getItem('bookingIds');
  const current: number[] = raw ? JSON.parse(raw) : [];

  if (!current.includes(id)) {
    localStorage.setItem('bookingIds', JSON.stringify([...current, id]));
  }
}

export default function SearchFlightsPage() {
  const { isAuthenticated } = useAuth();

  const [flightNumber, setFlightNumber] = useState('');
  const [airlineName, setAirlineName] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [flights, setFlights] = useState<Flight[]>([]);
  const [loading, setLoading] = useState(false);
  const [bookingLoadingId, setBookingLoadingId] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function loadFlights(event?: FormEvent) {
    event?.preventDefault();
    setError('');
    setSuccess('');

    if (from && to && new Date(from).getTime() > new Date(to).getTime()) {
      setError('La fecha de inicio no puede ser mayor que la fecha final.');
      return;
    }

    setLoading(true);

    try {
      const response = await searchFlights({
        flightNumber: flightNumber.trim() || undefined,
        airlineName: airlineName.trim() || undefined,
        estDepartureTimeFrom: toIsoFromDateTimeLocal(from),
        estDepartureTimeTo: toIsoFromDateTimeLocal(to),
      });

      setFlights(response.items ?? []);
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setLoading(false);
    }
  }

  async function handleBook(flight: Flight) {
    setError('');
    setSuccess('');
    setBookingLoadingId(flight.id);

    try {
      const booking = await bookFlight(flight.id);

      saveBookingId(booking.id);
      saveBookingFlight(flight);

      await loadFlights();
      setSuccess(`Reserva creada correctamente. ID de reserva: ${booking.id}.`);
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setBookingLoadingId(null);
    }
  }

  useEffect(() => {
    loadFlights();
  }, []);

  return (
    <section className="page-card wide-card">
      <div className="page-heading">
        <div>
          <div className="eyebrow">Explora vuelos</div>
          <h1>Búsqueda de vuelos</h1>
          <p>Busca por número de vuelo, aerolínea o rango de fechas de salida.</p>
        </div>
      </div>

      {error && <Message type="error">{error}</Message>}

      {success && (
        <Message type="success">
          {success} <Link to="/my-bookings">Ver mis reservas</Link>
        </Message>
      )}

      {!isAuthenticated && (
        <Message type="info">
          Puedes buscar vuelos sin iniciar sesión, pero debes iniciar sesión para reservar.
        </Message>
      )}

      <form className="search-grid" onSubmit={loadFlights}>
        <label>
          Número de vuelo
          <input value={flightNumber} onChange={(e) => setFlightNumber(e.target.value.toUpperCase())} placeholder="LA123" />
        </label>

        <label>
          Aerolínea
          <input value={airlineName} onChange={(e) => setAirlineName(e.target.value)} placeholder="LATAM" />
        </label>

        <label>
          Salida desde
          <input type="datetime-local" value={from} onChange={(e) => setFrom(e.target.value)} />
        </label>

        <label>
          Salida hasta
          <input type="datetime-local" value={to} onChange={(e) => setTo(e.target.value)} />
        </label>

        <button className="btn btn-primary" type="submit" disabled={loading}>
          {loading ? 'Buscando...' : 'Buscar'}
        </button>
      </form>

      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Número</th>
              <th>Aerolínea</th>
              <th>Salida</th>
              <th>Llegada</th>
              <th>Asientos</th>
              <th>Acción</th>
            </tr>
          </thead>

          <tbody>
            {flights.map((flight) => (
              <tr key={flight.id}>
                <td><strong>{flight.flightNumber}</strong></td>
                <td>{flight.airlineName}</td>
                <td>{formatDate(flight.estDepartureTime)}</td>
                <td>{formatDate(flight.estArrivalTime)}</td>
                <td>{flight.availableSeats}</td>
                <td>
                  {isAuthenticated ? (
                    <button
                      className="btn btn-small"
                      onClick={() => handleBook(flight)}
                      disabled={flight.availableSeats <= 0 || bookingLoadingId === flight.id}
                    >
                      {bookingLoadingId === flight.id ? 'Reservando...' : 'Reservar'}
                    </button>
                  ) : (
                    <Link className="btn btn-small" to="/login">
                      Login para reservar
                    </Link>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {!loading && flights.length === 0 && (
        <p className="empty-state">No encontramos vuelos con esos filtros.</p>
      )}
    </section>
  );
}
