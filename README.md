# Hotel K FORTUNE — Booking Backend

A Java 17 + Spring Boot + MySQL REST API for the supplied Vite/React website. It handles room enquiries, Viva Fine Dine table enquiries, Diva private dining enquiries, and Divi/Urvi banquet enquiries. It does **not** include birthday/anniversary or WhatsApp automation.

## 1. Requirements
- Java JDK 17 or later
- Apache Maven 3.8+
- MySQL Server running
- MySQL database named `hotel_k_fortune`

## 2. Create/check the database
In MySQL Workbench, run:
```sql
CREATE DATABASE IF NOT EXISTS hotel_k_fortune;
```
The backend creates a new table named `website_bookings` automatically. It does not drop or modify your existing tables. An optional manual schema is in `database/schema.sql`.

## 3. Set your MySQL password
Open `src/main/resources/application.properties`.
The default username is `root`. Set your password in Windows Command Prompt before starting:
```cmd
set DB_USERNAME=root
set DB_PASSWORD=YOUR_MYSQL_PASSWORD
set ADMIN_API_KEY=choose-a-long-private-key
```
Replace the password and admin key locally. Do not share them or publish them online. If your MySQL root account has no password, you can leave DB_PASSWORD empty.

## 4. Run the backend
Open Command Prompt in this project folder (the folder containing `pom.xml`):
```cmd
mvn clean package
mvn spring-boot:run
```
Keep this window open while testing. The API runs at `http://localhost:8080`.

## 5. Test the API
Health check:
```cmd
curl http://localhost:8080/api/health
```
Room enquiry:
```cmd
curl -X POST http://localhost:8080/api/bookings/room -H "Content-Type: application/json" -d "{\"name\":\"Test Guest\",\"phone\":\"9876543210\",\"date\":\"2027-01-15\",\"room\":\"Standard Room\",\"occupancy\":\"Double\",\"guests\":2,\"notes\":\"Test booking\"}"
```
Use a future date in your test.

## 6. API endpoints
Public website forms:
- `POST /api/bookings/room`
- `POST /api/bookings/restaurant`
- `POST /api/bookings/pdr`
- `POST /api/bookings/banquet`

All accept JSON fields: `name`, `phone`, `date` (YYYY-MM-DD), `time` (HH:mm, optional), `checkOutDate` (YYYY-MM-DD, optional), `room`, `occupancy`, `hall`, `guests`, `notes`.

Admin:
- `GET /api/admin/bookings`
- `GET /api/admin/bookings?type=ROOM`
- `GET /api/admin/bookings?status=PENDING`
- `PATCH /api/admin/bookings/{id}/status`

Admin requests require header `X-Admin-Key` with the value you configured in `ADMIN_API_KEY`.
Example:
```cmd
curl -H "X-Admin-Key: choose-a-long-private-key" http://localhost:8080/api/admin/bookings
```
Change a booking to confirmed:
```cmd
curl -X PATCH http://localhost:8080/api/admin/bookings/1/status -H "Content-Type: application/json" -H "X-Admin-Key: choose-a-long-private-key" -d "{\"status\":\"CONFIRMED\"}"
```
Allowed statuses: `PENDING`, `CONFIRMED`, `REJECTED`, `CANCELLED`.

## 7. Connect the React form
Your current `InquiryForm` uses `mailto:`. Replace its `submit` function with an async `fetch` call. Example:
```jsx
const submit = async e => {
  e.preventDefault();
  setSent(false);
  const type = kind.includes('Room') ? 'room'
    : kind.includes('Restaurant') ? 'restaurant'
    : kind.includes('Banquet') ? 'banquet' : 'pdr';

  try {
    const response = await fetch(`http://localhost:8080/api/bookings/${type}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...form,
        date: form.date,
        guests: Number(form.guests)
      })
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Could not submit enquiry');
    setSent(true);
    alert(`Enquiry received. Reference: ${result.bookingReference}`);
  } catch (error) {
    alert(error.message || 'Unable to contact the server. Please try again.');
  }
};
```
For production, move the API URL into a Vite environment variable (for example `VITE_API_BASE_URL`) and deploy the backend over HTTPS. Do not put the admin key in frontend code.

## Important booking note
This API stores enquiries as `PENDING`; it does not promise room/table/hall availability and does not automatically confirm a reservation. Your hotel team must review and confirm it. The supplied frontend currently asks for a room check-in date but not a check-out date, so checkOutDate is optional until you add that field to the form.

## Admin dashboard
The backend admin endpoints are ready, but the `App.jsx` you supplied does not include an admin dashboard page. A separate protected admin interface will need to be added to the frontend.
