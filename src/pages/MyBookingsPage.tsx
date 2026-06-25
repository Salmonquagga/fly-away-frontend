import { useEffect, useState } from 'react';
import { getBooking } from '../api/services';
import { getApiError } from '../api/api';
import Message from '../components/Message';
import type { BookingDetail, Flight } from '../types';

function formatDate(value: string) {
  return new Date(value).toLocaleString();
}

function getSavedFlights(): Flight[] {
  const raw = localStorage.getItem('bookingFlights');
  return raw ? JSON.parse(raw) : [];
}

function getSavedBookingIds(): number[] {
  const raw = localStorage.getItem('bookingIds');
  return raw ? JSON.parse(raw) : [];
}

function findAirlineName(booking: BookingDetail) {
  const savedFlight = getSavedFlights().find((flight) => flight.id === booking.flightId);
  return savedFlight?.airlineName ?? 'No incluido por backend';
}

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState<BookingDetail[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  async function loadBookings() {
    setError('');
    setLoading(true);

    try {
      const ids = getSavedBookingIds();
      const details = await Promise.all(ids.map((id) => getBooking(id)));
      setBookings(details);
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBookings();
  }, []);

  return (
    <section className="page-card wide-card">
      <div className="eyebrow">Historial local</div>
      <h1>Mis reservas</h1>
      <p>La lista se carga consultando el detalle de cada reserva guardada en localStorage.</p>

      {error && <Message type="error">{error}</Message>}
      {loading && <Message type="info">Cargando reservas...</Message>}

      {!loading && bookings.length === 0 && <p className="empty-state">Aún no tienes reservas guardadas en este navegador.</p>}

      {bookings.length > 0 && (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Número de vuelo</th>
                <th>Aerolínea</th>
                <th>Fecha de salida</th>
                <th>Cliente</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((booking) => (
                <tr key={booking.id}>
                  <td><strong>{booking.id}</strong></td>
                  <td>{booking.flightNumber}</td>
                  <td>{findAirlineName(booking)}</td>
                  <td>{formatDate(booking.estDepartureTime)}</td>
                  <td>{booking.customerFirstName} {booking.customerLastName}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
