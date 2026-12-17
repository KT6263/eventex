CREATE DATABASE IF NOT EXISTS eventx_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE eventx_db;

-- 1. Users Table
CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    mobile VARCHAR(20) NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('USER', 'ADMIN') NOT NULL DEFAULT 'USER',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_users_email (email)
);

-- 2. Categories Table
CREATE TABLE IF NOT EXISTS categories (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    image_url VARCHAR(500)
);

-- 3. Events Table
CREATE TABLE IF NOT EXISTS events (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    banner_url VARCHAR(500),
    category_id BIGINT NOT NULL,
    venue VARCHAR(200) NOT NULL,
    city VARCHAR(100) NOT NULL,
    event_date DATE NOT NULL,
    event_time TIME NOT NULL,
    organizer VARCHAR(150) NOT NULL,
    is_featured BOOLEAN DEFAULT FALSE,
    is_trending BOOLEAN DEFAULT FALSE,
    status ENUM('UPCOMING', 'ONGOING', 'COMPLETED', 'CANCELLED') NOT NULL DEFAULT 'UPCOMING',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_events_category FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT,
    INDEX idx_events_city (city),
    INDEX idx_events_date (event_date),
    INDEX idx_events_category (category_id)
);

-- 4. Ticket Types Table
CREATE TABLE IF NOT EXISTS ticket_types (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    event_id BIGINT NOT NULL,
    ticket_name VARCHAR(100) NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    total_quantity INT NOT NULL,
    available_quantity INT NOT NULL,
    CONSTRAINT fk_ticket_types_event FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
    CONSTRAINT chk_ticket_qty CHECK (available_quantity >= 0 AND available_quantity <= total_quantity)
);

-- 5. Bookings Table
CREATE TABLE IF NOT EXISTS bookings (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    booking_reference VARCHAR(50) NOT NULL UNIQUE,
    user_id BIGINT NOT NULL,
    event_id BIGINT NOT NULL,
    total_amount DECIMAL(10, 2) NOT NULL,
    discount_amount DECIMAL(10, 2) DEFAULT 0.00,
    booking_status ENUM('PENDING', 'CONFIRMED', 'CANCELLED', 'EXPIRED') NOT NULL DEFAULT 'PENDING',
    expires_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_bookings_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_bookings_event FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE RESTRICT,
    INDEX idx_bookings_ref (booking_reference),
    INDEX idx_bookings_user (user_id)
);

-- 6. Booking Tickets (Line Items) Table
CREATE TABLE IF NOT EXISTS booking_tickets (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    booking_id BIGINT NOT NULL,
    ticket_type_id BIGINT NOT NULL,
    quantity INT NOT NULL,
    unit_price DECIMAL(10, 2) NOT NULL,
    CONSTRAINT fk_bt_booking FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
    CONSTRAINT fk_bt_ticket_type FOREIGN KEY (ticket_type_id) REFERENCES ticket_types(id) ON DELETE RESTRICT
);

-- 7. Payments Table
CREATE TABLE IF NOT EXISTS payments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    booking_id BIGINT NOT NULL,
    payment_method ENUM('DEMO', 'RAZORPAY') NOT NULL,
    payment_reference VARCHAR(150) NOT NULL,
    razorpay_order_id VARCHAR(150),
    amount DECIMAL(10, 2) NOT NULL,
    payment_status ENUM('PENDING', 'SUCCESS', 'FAILED', 'REFUNDED') NOT NULL DEFAULT 'PENDING',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_payments_booking FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE
);

-- 8. Digital E-Tickets Table
CREATE TABLE IF NOT EXISTS tickets (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    booking_id BIGINT NOT NULL,
    ticket_type_id BIGINT NOT NULL,
    ticket_reference VARCHAR(64) NOT NULL UNIQUE,
    qr_code MEDIUMTEXT NOT NULL,
    ticket_status ENUM('VALID', 'USED', 'CANCELLED') NOT NULL DEFAULT 'VALID',
    issued_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_tickets_booking FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
    CONSTRAINT fk_tickets_type FOREIGN KEY (ticket_type_id) REFERENCES ticket_types(id) ON DELETE RESTRICT,
    INDEX idx_tickets_ref (ticket_reference)
);

-- 9. Reviews Table
CREATE TABLE IF NOT EXISTS reviews (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    event_id BIGINT NOT NULL,
    rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_reviews_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_reviews_event FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
);

-- Seed 8 Categories
INSERT INTO categories (name, description, image_url) VALUES
('Music Concerts', 'Live performances, stadium tours, electronic festivals, and acoustic nights.', 'https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?auto=format&fit=crop&w=800&q=80'),
('Sports Events', 'Championship matches, marathons, esports tournaments, and live stadium action.', 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=800&q=80'),
('College Festivals', 'Inter-collegiate cultural fests, hackathons, battle of bands, and youth carnivals.', 'https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=800&q=80'),
('Technology Conferences', 'AI summits, developer conferences, cloud workshops, and product keynotes.', 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=800&q=80'),
('Workshops', 'Hands-on masterclasses in design, coding, photography, finance, and leadership.', 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=800&q=80'),
('Business Events', 'Startup pitch days, venture capital forums, executive networking, and summits.', 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=800&q=80'),
('Comedy Shows', 'Stand-up specials, improv nights, open mics, and touring comedy ensembles.', 'https://images.unsplash.com/photo-1585699324551-f6c309eedeca?auto=format&fit=crop&w=800&q=80'),
('Art and Cultural Events', 'Gallery exhibitions, classical theatre, heritage walks, and contemporary art fairs.', 'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?auto=format&fit=crop&w=800&q=80');

-- Seed Sample Events
INSERT INTO events (title, description, banner_url, category_id, venue, city, event_date, event_time, organizer, is_featured, is_trending, status) VALUES
('Neon Pulse: Synthwave & Electronic Night', 'Experience an immersive audiovisual journey featuring top international electronic artists, 3D laser mapping, and spatial surround sound.', 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1400&q=80', 1, 'Jio World Garden', 'Mumbai', '2026-12-28', '19:30:00', 'Apex Live Entertainment', TRUE, TRUE, 'UPCOMING'),
('India AI & Cloud Architecture Summit 2026', 'Two days of deep-dive engineering talks, live system design labs, and keynotes from principal architects building next-gen distributed AI systems.', 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1400&q=80', 4, 'Bangalore International Exhibition Centre', 'Bengaluru', '2027-01-15', '09:30:00', 'DevScale Foundation', TRUE, TRUE, 'UPCOMING'),
('Midnight Laughs: Stand-Up Comedy Gala', 'An unscripted evening of sharp observational humor and crowd work featuring five headlining comedians under one roof.', 'https://images.unsplash.com/photo-1527224857830-43a7acc85260?auto=format&fit=crop&w=1400&q=80', 7, 'Siri Fort Auditorium', 'New Delhi', '2026-12-22', '20:00:00', 'Canvas Laugh Collective', TRUE, FALSE, 'UPCOMING'),
('TechVerve 2026: National Inter-College Fest', '48-hour hackathon, robotics combat arena, pro-nite concert, and startup expo hosted across a sprawling 100-acre campus.', 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1400&q=80', 3, 'Main Open Air Theatre, IIT Campus', 'Hyderabad', '2027-02-05', '10:00:00', 'Student Activity Council', FALSE, TRUE, 'UPCOMING');

INSERT INTO ticket_types (event_id, ticket_name, price, total_quantity, available_quantity) VALUES
(1, 'General Admission', 1499.00, 500, 420),
(1, 'Premium', 2999.00, 200, 145),
(1, 'VIP', 5999.00, 50, 18),
(2, 'General Admission', 2499.00, 400, 310),
(2, 'Premium', 4999.00, 150, 92),
(2, 'VIP', 8999.00, 40, 12),
(3, 'General Admission', 799.00, 300, 210),
(3, 'Premium', 1499.00, 100, 64),
(3, 'VIP', 2499.00, 30, 9),
(4, 'General Admission', 499.00, 1000, 850),
(4, 'Premium', 999.00, 300, 240),
(4, 'VIP', 1999.00, 100, 75);
