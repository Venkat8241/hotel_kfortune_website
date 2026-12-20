
import React, { useState } from 'react'
import { createRoot } from 'react-dom/client'

import {
  Menu,
  X,
  ArrowUpRight,
  BedDouble,
  Utensils,
  Users,
  CalendarDays,
  MapPin,
  Phone,
  Mail,
  ChevronDown,
  CheckCircle2,
  Sparkles
} from 'lucide-react'

import './style.css'
import AdminApp from './AdminApp.jsx'

const A = '/src/assets/'
const API_BASE_URL = ''

const hotelPhone = '08518227222'
const banquetPhone = '7842434472'
const hotelEmail = 'info@hotelkfortune.com'

function Header() {
  const [menuOpen, setMenuOpen] = useState(false)

  const links = [
    ['About', '#about'],
    ['Rooms', '#rooms'],
    ['Restaurant', '#restaurant'],
    ['Private Dining', '#pdr'],
    ['Banquets', '#banquets'],
    ['Contact', '#contact']
  ]

  return (
    <header className="site-header">
      <a href="#home" className="brand">
        <img
          className="hotel-main-logo"
          src={A + 'hotel-logo.png'}
          alt="Hotel K Fortune"
        />
      </a>

      <button
        className="menu-toggle"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label="Toggle menu"
      >
        {menuOpen ? <X /> : <Menu />}
      </button>

      <nav className={menuOpen ? 'nav-links open' : 'nav-links'}>
        {links.map(([label, href]) => (
          <a
            key={href}
            href={href}
            onClick={() => setMenuOpen(false)}
          >
            {label}
          </a>
        ))}

        <a
          href="/admin"
          className="admin-link"
          onClick={() => setMenuOpen(false)}
        >
          Admin
        </a>
      </nav>
    </header>
  )
}

function SectionTitle({ eyebrow, title, description }) {
  return (
    <div className="section-title">
      {eyebrow && <span>{eyebrow}</span>}
      <h2>{title}</h2>
      {description && <p>{description}</p>}
    </div>
  )
}

function InquiryForm({ kind, compact = false }) {
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [form, setForm] = useState({
    name: '',
    phone: '',
    date: '',
    checkOutDate: '',
    time: '',
    guests: '2',
    occupancy: 'Double',
    room: 'Standard Room',
    hall: 'Divi Banquet Hall',
    notes: ''
  })

  const today = new Date()

  const localToday = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0')
  ].join('-')

  const isRoom = kind.includes('Room')
  const isRestaurant = kind.includes('Restaurant')
  const isPDR = kind.includes('Diva')
  const isBanquet = kind.includes('Banquet')

  const update = (e) => {
    const { name, value } = e.target

    setForm(prev => ({
      ...prev,
      [name]: value,
      ...(name === 'date' ? { checkOutDate: '' } : {})
    }))

    setError('')
    setSent(false)
  }

  const submit = async (e) => {
    e.preventDefault()

    if (loading) return

    setError('')
    setSent(false)

    if (!form.name.trim()) {
      setError('Please enter your name.')
      return
    }

    if (!form.phone.trim()) {
      setError('Please enter your phone number.')
      return
    }

    if (!form.date || form.date < localToday) {
      setError('Please select a valid date.')
      return
    }

    if (isRoom && !form.checkOutDate) {
      setError('Please select your check-out date.')
      return
    }

    if (isRoom && form.checkOutDate <= form.date) {
      setError('Check-out date must be after check-in date.')
      return
    }

    const guestCount = Number(form.guests)

    const maxGuests = isRoom
      ? 6
      : isBanquet
        ? (form.hall.startsWith('Divi') ? 350 : 150)
        : 30

    if (
      !Number.isInteger(guestCount) ||
      guestCount < 1 ||
      guestCount > maxGuests
    ) {
      setError(`Please enter between 1 and ${maxGuests} guests.`)
      return
    }

    let endpoint = ''

    if (isRoom) endpoint = '/api/bookings/room'
    else if (isRestaurant) endpoint = '/api/bookings/restaurant'
    else if (isPDR) endpoint = '/api/bookings/pdr'
    else if (isBanquet) endpoint = '/api/bookings/banquet'
    else {
      setError('Invalid booking category.')
      return
    }

    const payload = {
      name: form.name.trim(),
      phone: form.phone.trim(),
      date: form.date,
      guests: guestCount,
      notes: form.notes.trim()
    }

    if (form.time) payload.time = form.time

    if (isRoom) {
      payload.checkOutDate = form.checkOutDate
      payload.room = form.room
      payload.occupancy = form.occupancy
    }

    if (isBanquet) payload.hall = form.hall

    setLoading(true)

    try {
      const response = await fetch(
        `${API_BASE_URL}${endpoint}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(payload)
        }
      )

      const result = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(
          result.message ||
          result.error ||
          'Unable to submit your enquiry. Please try again.'
        )
      }

      setSent(true)

      setForm({
        name: '',
        phone: '',
        date: '',
        checkOutDate: '',
        time: '',
        guests: '2',
        occupancy: 'Double',
        room: 'Standard Room',
        hall: 'Divi Banquet Hall',
        notes: ''
      })

    } catch (err) {
      setError(
        err.message ||
        'Unable to connect to the hotel booking server.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <form
      className={'inquiry-form ' + (compact ? 'compact' : '')}
      onSubmit={submit}
    >
      <div className="form-grid">
        <label>
          Your name
          <input
            name="name"
            value={form.name}
            onChange={update}
            placeholder="Full name"
            maxLength={100}
            required
          />
        </label>

        <label>
          Phone number
          <input
            name="phone"
            value={form.phone}
            onChange={update}
            placeholder="+91"
            type="tel"
            maxLength={20}
            required
          />
        </label>

        <label>
          {isRoom ? 'Check-in date' : 'Preferred date'}
          <input
            name="date"
            value={form.date}
            onChange={update}
            type="date"
            min={localToday}
            required
          />
        </label>

        {isRoom && (
          <label>
            Check-out date
            <input
              name="checkOutDate"
              value={form.checkOutDate}
              onChange={update}
              type="date"
              min={form.date || localToday}
              disabled={!form.date}
              required
            />
          </label>
        )}

        <label>
          {isRoom ? 'Room type' : 'Preferred time'}

          {isRoom ? (
            <select
              name="room"
              value={form.room}
              onChange={update}
            >
              <option>Standard Room</option>
              <option>Superior Room</option>
              <option>Suite</option>
            </select>
          ) : (
            <input
              name="time"
              value={form.time}
              onChange={update}
              type="time"
            />
          )}
        </label>

        {isRoom && (
          <label>
            Occupancy
            <select
              name="occupancy"
              value={form.occupancy}
              onChange={update}
            >
              <option>Single</option>
              <option>Double</option>
            </select>
          </label>
        )}

        {isBanquet && (
          <label>
            Preferred hall
            <select
              name="hall"
              value={form.hall}
              onChange={update}
            >
              <option>Divi Banquet Hall</option>
              <option>Urvi Banquet Hall</option>
            </select>
          </label>
        )}

        <label>
          Number of guests
          <input
            name="guests"
            value={form.guests}
            onChange={update}
            type="number"
            min="1"
            max={
              isRoom
                ? 6
                : isBanquet
                  ? (form.hall.startsWith('Divi') ? 350 : 150)
                  : 30
            }
            required
          />
        </label>
      </div>

      <label>
        Additional details
        <textarea
          name="notes"
          value={form.notes}
          onChange={update}
          placeholder="Share your preferences or special requests..."
          rows="3"
          maxLength={1000}
        />
      </label>

      <button
        className="button button-gold"
        type="submit"
        disabled={loading}
      >
        {loading ? 'Submitting...' : 'Send enquiry'}
        {!loading && <ArrowUpRight size={17} />}
      </button>

      {sent && (
        <p className="form-note">
          <CheckCircle2 size={15} />
          Your enquiry has been submitted successfully!
          Our hotel team will contact you to confirm availability.
        </p>
      )}

      {error && (
        <p className="form-note" style={{ color: '#b42318' }}>
          {error}
        </p>
      )}

      <p className="form-disclaimer">
        Your enquiry will be saved in our booking system.
        Your booking is not confirmed until the hotel team approves it.
      </p>
    </form>
  )
}

function BookingCard({ image, title, description, kind, capacity }) {
  return (
    <article className="service-card">
      <img src={A + image} alt={title} />

      <div className="service-card-content">
        <h3>{title}</h3>
        <p>{description}</p>

        {capacity && <p>{capacity}</p>}

        <details>
          <summary>
            Enquire / Book <ChevronDown size={16} />
          </summary>

          <InquiryForm kind={kind} compact />
        </details>
      </div>
    </article>
  )
}

function App() {
  return (
    <>
      <Header />

      <main>
        <section className="hero" id="home">
          <div className="hero-content">
            <span>WELCOME TO HOTEL K FORTUNE</span>
            <h1>Stay. Dine. Celebrate.</h1>

            <p>
              Experience comfort, hospitality and memorable celebrations
              at Hotel K Fortune, Kurnool.
            </p>

            <a href="#rooms" className="button button-gold">
              Explore Our Services <ArrowUpRight size={17} />
            </a>
          </div>

          <img
            className="hero-image hotel-exterior-image"
            src={A + 'hotel-exterior.webp'}
            alt="Hotel K Fortune exterior"
          />
        </section>

        <section className="section about-section" id="about">
          <SectionTitle
            eyebrow="ABOUT US"
            title="Welcome to Hotel K Fortune"
            description="A destination for comfortable stays, fine dining and special celebrations in Kurnool."
          />

          <div className="about-grid">
            <img src={A + 'hotel-lobby.webp'} alt="Hotel lobby" />

            <div>
              <h3>Hospitality with comfort and elegance</h3>

              <p>
                Hotel K Fortune brings together comfortable accommodation,
                delicious dining and elegant event spaces under one roof.
                Whether you are travelling, dining with family or celebrating
                a special occasion, we are here to make your experience memorable.
              </p>

              <p>
                <MapPin size={16} /> Nandyal Road, Near G Pulla Reddy
                Engineering College, Kurnool - 518007.
              </p>

              <a href="#contact" className="text-link">
                Contact us <ArrowUpRight size={16} />
              </a>
            </div>
          </div>
        </section>

        <section className="section" id="rooms">
          <SectionTitle
            eyebrow="ACCOMMODATION"
            title="Stay in Comfort"
            description="Choose the room that suits your stay."
          />

          <div className="service-grid">
            <BookingCard
              image="standard-room.webp"
              title="Standard Room"
              description="A comfortable room for a relaxing stay."
              kind="Room booking"
            />

            <BookingCard
              image="superior-room.webp"
              title="Superior Room"
              description="Upgrade your experience with enhanced comfort and elegance."
              kind="Room booking"
            />

            <BookingCard
              image="suites.webp"
              title="Suites"
              description="Enjoy additional space and an elevated stay experience."
              kind="Room booking"
            />
          </div>
        </section>

        <section className="section restaurant-section" id="restaurant">
          <SectionTitle
            eyebrow="VIVA FINE DINE"
            title="A Taste to Remember"
            description="Enjoy delicious food and memorable dining experiences."
          />

          <div className="feature-grid">
            <img
              src={A + 'restaurant.webp'}
              alt="Viva Fine Dine restaurant"
            />

            <div>
              <img
                className="viva-logo"
                src={A + 'viva-logo.webp'}
                alt="Viva Fine Dine"
              />

              <h3>Viva Fine Dine</h3>

              <p>
                Discover a delightful dining experience with family and friends.
                Table enquiries are welcome.
              </p>

              <InquiryForm kind="Restaurant table booking" />
            </div>
          </div>
        </section>

        <section className="section" id="pdr">
          <SectionTitle
            eyebrow="PRIVATE DINING"
            title="Celebrate Your Special Moments"
            description="A private setting for birthdays, anniversaries and family celebrations."
          />

          <div className="feature-grid">
            <img src={A + 'pdr.webp'} alt="Private dining area" />

            <div>
              <h3>Private Dining Area DIVA</h3>

              <p>
                Make your special occasions memorable with a private dining
                experience at Hotel K Fortune.
              </p>

              <InquiryForm kind="Diva private dining booking" />
            </div>
          </div>
        </section>

        <section className="section banquet-section" id="banquets">
          <SectionTitle
            eyebrow="EVENTS & CELEBRATIONS"
            title="Our Banquet Halls"
            description="Elegant venues for weddings, celebrations, meetings and events."
          />

          <div className="service-grid">
            <BookingCard
              image="divi-hall.png"
              title="Divi Banquet Hall"
              description="An elegant space for your celebrations."
              capacity="Capacity: Up to 350 guests"
              kind="Banquet hall booking"
            />

            <BookingCard
              image="urvi-hall.jpeg"
              title="Urvi Banquet Hall"
              description="A venue for intimate and memorable occasions."
              capacity="Capacity: Up to 150 guests"
              kind="Banquet hall booking"
            />
          </div>
        </section>

        <section className="section hotel-gallery">
          <SectionTitle
            eyebrow="DISCOVER OUR HOTEL"
            title="A Glimpse of Hotel K Fortune"
          />

          <img
            src={A + 'viva-entrance.webp'}
            alt="Hotel K Fortune entrance"
          />
        </section>

        <section className="section contact-section" id="contact">
          <SectionTitle
            eyebrow="GET IN TOUCH"
            title="We Look Forward to Welcoming You"
            description="Contact our team for room bookings, dining and event enquiries."
          />

          <div className="contact-grid">
            <p>
              <MapPin /> Nandyal Road, Kurnool, Andhra Pradesh - 518007
            </p>

            <p>
              <Phone /> {hotelPhone}
            </p>

            <p>
              <Mail /> {hotelEmail}
            </p>
          </div>

          <a
            className="button button-gold"
            href={`tel:${hotelPhone}`}
          >
            Call Hotel K Fortune <Phone size={17} />
          </a>
        </section>
      </main>

      <footer className="site-footer">
        <img src={A + 'hotel-logo.png'} alt="Hotel K Fortune" />

        <p>Hotel K Fortune, Kurnool</p>
        <p>Stay. Dine. Celebrate.</p>

        <p>
          © {new Date().getFullYear()} Hotel K Fortune. All rights reserved.
        </p>
      </footer>
    </>
  )
}

const isAdminPage =
  window.location.pathname.replace(/\/+$/, '') === '/admin'

createRoot(document.getElementById('root')).render(
  isAdminPage ? <AdminApp /> : <App />
)
