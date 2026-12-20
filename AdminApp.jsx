
import React, { useMemo, useState } from 'react';
import './admin.css';

// Use the same domain for frontend and backend API requests.
const API = '';

export default function AdminApp() {
  const [key, setKey] = useState('');
  const [loggedIn, setLoggedIn] = useState(false);
  const [bookings, setBookings] = useState([]);
  const [type, setType] = useState('ALL');
  const [status, setStatus] = useState('ALL');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function loadBookings(adminKey) {
    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${API}/api/admin/bookings`, {
        headers: {
          'X-Admin-Key': adminKey
        }
      });

      if (!response.ok) {
        throw new Error(
          response.status === 401 || response.status === 403
            ? 'Invalid admin key or access denied.'
            : `Unable to load bookings (${response.status}).`
        );
      }

      const data = await response.json();

      setBookings(
        Array.isArray(data)
          ? data
          : data.content || data.bookings || []
      );

      setKey(adminKey);
      setLoggedIn(true);

    } catch (err) {
      setError(err.message || 'Could not connect to the backend.');
      setLoggedIn(false);
      setBookings([]);
    } finally {
      setLoading(false);
    }
  }

  async function login(event) {
    event.preventDefault();

    const enteredKey = key.trim();

    if (enteredKey) {
      await loadBookings(enteredKey);
    }
  }

  async function updateStatus(id, newStatus) {
    if (!window.confirm(`Change this booking to ${newStatus}?`)) return;

    try {
      const response = await fetch(
        `${API}/api/admin/bookings/${id}/status`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            'X-Admin-Key': key
          },
          body: JSON.stringify({ status: newStatus })
        }
      );

      if (!response.ok) {
        throw new Error(`Could not update booking (${response.status}).`);
      }

      await loadBookings(key);

    } catch (err) {
      setError(err.message || 'Unable to update booking.');
    }
  }

  function logout() {
    sessionStorage.removeItem('kfortune_admin_key');
    localStorage.removeItem('kfortune_admin_key');

    setKey('');
    setLoggedIn(false);
    setBookings([]);
    setError('');
    setType('ALL');
    setStatus('ALL');
  }

  const filtered = useMemo(() => {
    return bookings.filter((booking) => {
      const bookingType = booking.bookingType || booking.type || '';
      const bookingStatus = booking.status || '';

      return (
        (type === 'ALL' || bookingType === type) &&
        (status === 'ALL' || bookingStatus === status)
      );
    });
  }, [bookings, type, status]);

  const count = (value) =>
    bookings.filter((booking) => booking.status === value).length;

  // ADMIN LOGIN PAGE

  if (!loggedIn) {
    return (
      <main className="admin-login-page">
        <form className="admin-login-card" onSubmit={login}>
          <div className="admin-brand">K FORTUNE</div>

          <p className="admin-eyebrow">HOTEL MANAGEMENT</p>

          <h1>Admin Login</h1>

          <p>Sign in to manage website bookings.</p>

          <label>Admin API Key</label>

          <input
            type="password"
            value={key}
            onChange={(e) => setKey(e.target.value)}
            placeholder="Enter your admin key"
            autoComplete="current-password"
            required
          />

          {error && (
            <div className="admin-error">{error}</div>
          )}

          <button
            className="admin-primary"
            disabled={loading}
            type="submit"
          >
            {loading ? 'Connecting...' : 'Login'}
          </button>

          <a className="admin-back" href="/">
            ← Back to website
          </a>
        </form>
      </main>
    );
  }

  // ADMIN DASHBOARD

  return (
    <main className="admin-page">
      <header className="admin-header">
        <div>
          <div className="admin-brand">K FORTUNE</div>
          <p>BOOKING MANAGEMENT</p>
        </div>

        <div className="admin-header-actions">
          <button
            onClick={() => loadBookings(key)}
            disabled={loading}
          >
            Refresh
          </button>

          <button onClick={logout}>
            Logout
          </button>
        </div>
      </header>

      <section className="admin-content">
        <div className="admin-heading">
          <div>
            <p className="admin-eyebrow">
              HOTEL K FORTUNE · KURNOOL
            </p>

            <h1>Booking Dashboard</h1>

            <p>View and manage customer booking requests.</p>
          </div>
        </div>

        <div className="admin-stats">
          <div>
            <span>Total Bookings</span>
            <strong>{bookings.length}</strong>
          </div>

          <div>
            <span>Pending</span>
            <strong>{count('PENDING')}</strong>
          </div>

          <div>
            <span>Confirmed</span>
            <strong>{count('CONFIRMED')}</strong>
          </div>

          <div>
            <span>Rejected</span>
            <strong>{count('REJECTED')}</strong>
          </div>

          <div>
            <span>Cancelled</span>
            <strong>{count('CANCELLED')}</strong>
          </div>
        </div>

        <section className="admin-table-card">
          <div className="admin-table-heading">
            <h2>Customer Bookings</h2>

            <div className="admin-filters">
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
              >
                <option value="ALL">All Categories</option>
                <option value="ROOM">Room</option>
                <option value="RESTAURANT">Restaurant</option>
                <option value="PDR">Private Dining</option>
                <option value="BANQUET">Banquet</option>
              </select>

              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="ALL">All Statuses</option>
                <option value="PENDING">Pending</option>
                <option value="CONFIRMED">Confirmed</option>
                <option value="REJECTED">Rejected</option>
                <option value="CANCELLED">Cancelled</option>
              </select>
            </div>
          </div>

          {error && (
            <div className="admin-error">{error}</div>
          )}

          {loading ? (
            <p className="admin-empty">Loading bookings...</p>
          ) : filtered.length === 0 ? (
            <p className="admin-empty">No bookings found.</p>
          ) : (
            <div className="admin-table-scroll">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Reference</th>
                    <th>Customer</th>
                    <th>Category</th>
                    <th>Details</th>
                    <th>Date & Time</th>
                    <th>Guests</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filtered.map((booking) => {
                    const id = booking.id;

                    const bookingType =
                      booking.bookingType || booking.type || '—';

                    const details = [
                      booking.room,
                      booking.occupancy,
                      booking.hall
                    ].filter(Boolean).join(' · ');

                    return (
                      <tr key={id}>
                        <td>
                          {booking.bookingReference || id || '—'}
                        </td>

                        <td>
                          <strong>{booking.name || '—'}</strong>
                          <small>{booking.phone || '—'}</small>
                        </td>

                        <td>{bookingType}</td>

                        <td>
                          {details || booking.notes || '—'}
                        </td>

                        <td>
                          {booking.date || '—'}
                          <small>{booking.time || ''}</small>
                        </td>

                        <td>{booking.guests ?? '—'}</td>

                        <td>
                          <span
                            className={`admin-status ${(booking.status || '').toLowerCase()}`}
                          >
                            {booking.status || 'UNKNOWN'}
                          </span>
                        </td>

                        <td>
                          <div className="admin-actions">
                            {booking.status !== 'CONFIRMED' && (
                              <button
                                onClick={() =>
                                  updateStatus(id, 'CONFIRMED')
                                }
                              >
                                Confirm
                              </button>
                            )}

                            {booking.status !== 'REJECTED' && (
                              <button
                                onClick={() =>
                                  updateStatus(id, 'REJECTED')
                                }
                              >
                                Reject
                              </button>
                            )}

                            {booking.status !== 'CANCELLED' && (
                              <button
                                onClick={() =>
                                  updateStatus(id, 'CANCELLED')
                                }
                              >
                                Cancel
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </section>
    </main>
  );
}
