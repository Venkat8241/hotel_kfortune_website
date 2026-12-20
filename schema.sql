USE hotel_k_fortune;

CREATE TABLE IF NOT EXISTS website_bookings (
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    booking_reference VARCHAR(30) NOT NULL UNIQUE,
    booking_type VARCHAR(20) NOT NULL,
    guest_name VARCHAR(120) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    booking_date DATE NOT NULL,
    booking_time TIME NULL,
    check_out_date DATE NULL,
    room_type VARCHAR(40) NULL,
    occupancy VARCHAR(20) NULL,
    hall_name VARCHAR(60) NULL,
    guests INT NOT NULL,
    notes TEXT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_website_bookings_type (booking_type),
    INDEX idx_website_bookings_status (status),
    INDEX idx_website_bookings_date (booking_date)
);
