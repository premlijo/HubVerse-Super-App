-- HubVerse Relational Database MySQL Schema
-- Version 1.0 (CakeHub Active E-Commerce)

CREATE DATABASE IF NOT EXISTS hubverse_db;
USE hubverse_db;

-- 1. Users Table (Core accounts and auth authentication roles)
CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    mobile VARCHAR(15) NOT NULL UNIQUE,
    email VARCHAR(100) UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) DEFAULT 'CUSTOMER' COMMENT 'Roles: CUSTOMER, ADMIN',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_user_mobile (mobile)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Categories Table (Dynamic catalog index for multiple Hub modules)
CREATE TABLE IF NOT EXISTS categories (
    id VARCHAR(50) PRIMARY KEY COMMENT 'Unique string identifier/slug (e.g. flour, dairy)',
    name VARCHAR(100) NOT NULL,
    image_url VARCHAR(255),
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Products Table (Generic raw materials and future services products catalog)
CREATE TABLE IF NOT EXISTS products (
    id VARCHAR(50) PRIMARY KEY COMMENT 'Unique slug or UUID string identifier',
    category_id VARCHAR(50) NOT NULL,
    brand VARCHAR(100) NOT NULL,
    name VARCHAR(150) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    discount_price DECIMAL(10,2) DEFAULT NULL COMMENT 'Optional sale price',
    discount_percent INT DEFAULT NULL COMMENT 'Visual display helper percentage',
    stock INT NOT NULL DEFAULT 0,
    weight VARCHAR(30) NOT NULL COMMENT 'Unit size (e.g. 500 g, 5 kg)',
    image_url VARCHAR(255),
    status VARCHAR(30) DEFAULT 'In Stock' COMMENT 'Statuses: In Stock, Low Stock, Out of Stock',
    rating DECIMAL(3,2) DEFAULT 0.0,
    reviews_count INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON UPDATE CASCADE,
    INDEX idx_product_category (category_id),
    INDEX idx_product_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Addresses Table (Customer shipping locations)
CREATE TABLE IF NOT EXISTS addresses (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    name VARCHAR(100) NOT NULL COMMENT 'Receiver full name',
    mobile VARCHAR(15) NOT NULL COMMENT 'Contact mobile for delivery executives',
    address_line VARCHAR(255) NOT NULL COMMENT 'Building, street, apartment details',
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    pincode VARCHAR(10) NOT NULL,
    type VARCHAR(20) DEFAULT 'HOME' COMMENT 'Tags: HOME, WORK, OTHER',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_address_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Orders Table (Checkout headers representing purchases)
CREATE TABLE IF NOT EXISTS orders (
    id VARCHAR(50) PRIMARY KEY COMMENT 'Unique ORD-YYYY-NNNN format identifier',
    user_id BIGINT NOT NULL,
    address_id BIGINT NOT NULL,
    delivery_slot VARCHAR(50) NOT NULL COMMENT 'E.g. Standard (Same Day), Express (1-2 hrs)',
    total_amount DECIMAL(10,2) NOT NULL,
    discount_amount DECIMAL(10,2) DEFAULT 0.0,
    coupon_applied VARCHAR(50) DEFAULT NULL,
    payment_method VARCHAR(30) DEFAULT 'UPI' COMMENT 'Methods: UPI, CARD, COD',
    payment_status VARCHAR(30) DEFAULT 'PENDING' COMMENT 'Razorpay Statuses: PENDING, PAID, FAILED',
    order_status VARCHAR(40) DEFAULT 'PLACED' COMMENT 'Trackers: PLACED, CONFIRMED, PROCESSING, OUT_FOR_DELIVERY, DELIVERED',
    razorpay_order_id VARCHAR(100) DEFAULT NULL,
    razorpay_payment_id VARCHAR(100) DEFAULT NULL,
    razorpay_signature VARCHAR(255) DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (address_id) REFERENCES addresses(id),
    INDEX idx_order_user (user_id),
    INDEX idx_order_status (order_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Order Items Table (Relates purchases to catalog items)
CREATE TABLE IF NOT EXISTS order_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_id VARCHAR(50) NOT NULL,
    product_id VARCHAR(50) NOT NULL,
    quantity INT NOT NULL,
    price DECIMAL(10,2) NOT NULL COMMENT 'Unit price snapshot at sale time',
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id),
    INDEX idx_item_order (order_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Notifications Table (Live system log of notifications dispatched to user)
CREATE TABLE IF NOT EXISTS notifications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    title VARCHAR(150) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(30) NOT NULL COMMENT 'Types: ORDER, OFFER, PRODUCT',
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_notif_user (user_id),
    INDEX idx_notif_read (is_read)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Initial Categories Seed Data
INSERT INTO categories (id, name, image_url, description) VALUES
('flour', 'Flour & Grains', 'https://images.unsplash.com/photo-1574316071802-0d684efa7bf5?auto=format&fit=crop&q=80&w=400', 'High-quality flour types including Maida, wheat, and gluten-free blends.'),
('dairy', 'Dairy & Fats', 'https://images.unsplash.com/photo-1628088062854-d1870b4553da?auto=format&fit=crop&q=80&w=400', 'Premium butter, whipped cream, cheese, and milk raw materials.'),
('sweeteners', 'Sweeteners', 'https://images.unsplash.com/photo-1581798459219-318e76aecc7b?auto=format&fit=crop&q=80&w=400', 'Castor sugar, brown sugar, icing sugar, and zero-calorie alternatives.'),
('decorations', 'Cake Decorations', 'https://images.unsplash.com/photo-1550617931-e17a7b70dce2?auto=format&fit=crop&q=80&w=400', 'Cake toppers, stickers, ribbons, edible glitters, and packaging supplies.');
