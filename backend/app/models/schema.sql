
PRAGMA foreign_keys = ON;

-- ==========================================
-- 1. USERS
-- Customers, restaurant admins and delivery partners
-- ==========================================

CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,

    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    phone TEXT UNIQUE,

    password_hash TEXT NOT NULL,

    role TEXT NOT NULL CHECK (
        role IN ('customer', 'restaurant', 'delivery')
    ),

    is_active INTEGER NOT NULL DEFAULT 1
        CHECK (is_active IN (0, 1)),

    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);


-- ==========================================
-- 2. RESTAURANTS
-- ==========================================

CREATE TABLE IF NOT EXISTS restaurants (
    id INTEGER PRIMARY KEY,

    admin_user_id INTEGER UNIQUE,

    name TEXT NOT NULL,
    rating REAL NOT NULL DEFAULT 0,
    delivery_time TEXT,
    price_for_two REAL NOT NULL DEFAULT 0,
    delivery_fee REAL NOT NULL DEFAULT 0,

    offer TEXT,
    location TEXT,
    is_open INTEGER NOT NULL DEFAULT 1
        CHECK (is_open IN (0, 1)),

    image TEXT,

    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (admin_user_id)
        REFERENCES users(id) ON DELETE SET NULL
);


-- ==========================================
-- 3. RESTAURANT CUISINES
-- One restaurant can have multiple cuisines
-- ==========================================

CREATE TABLE IF NOT EXISTS restaurant_cuisines (
    restaurant_id INTEGER NOT NULL,
    cuisine TEXT NOT NULL,

    PRIMARY KEY (restaurant_id, cuisine),

    FOREIGN KEY (restaurant_id)
        REFERENCES restaurants(id) ON DELETE CASCADE
);


-- ==========================================
-- 4. MENU ITEMS
-- ==========================================

CREATE TABLE IF NOT EXISTS menu_items (
    id INTEGER PRIMARY KEY,

    restaurant_id INTEGER NOT NULL,

    name TEXT NOT NULL,
    description TEXT,
    price REAL NOT NULL CHECK (price >= 0),

    category TEXT NOT NULL,

    is_veg INTEGER NOT NULL DEFAULT 0
        CHECK (is_veg IN (0, 1)),

    is_available INTEGER NOT NULL DEFAULT 1
        CHECK (is_available IN (0, 1)),

    image TEXT,

    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (restaurant_id)
        REFERENCES restaurants(id) ON DELETE CASCADE
);


-- ==========================================
-- 5. ORDERS
-- ==========================================

CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,

    order_number TEXT NOT NULL UNIQUE,

    customer_id INTEGER NOT NULL,
    restaurant_id INTEGER NOT NULL,

    customer_name TEXT NOT NULL,
    customer_phone TEXT NOT NULL,

    delivery_address TEXT NOT NULL,
    city TEXT NOT NULL,
    postal_code TEXT NOT NULL,
    delivery_instructions TEXT,

    subtotal REAL NOT NULL CHECK (subtotal >= 0),
    delivery_fee REAL NOT NULL DEFAULT 0,
    tax REAL NOT NULL DEFAULT 0,
    discount REAL NOT NULL DEFAULT 0,
    total REAL NOT NULL CHECK (total >= 0),

    promo_code TEXT,

    payment_method TEXT NOT NULL
        CHECK (payment_method IN ('UPI', 'Card', 'COD')),

    payment_status TEXT NOT NULL DEFAULT 'Pending'
        CHECK (payment_status IN (
            'Pending', 'Paid', 'Failed', 'Refunded'
        )),

    status TEXT NOT NULL DEFAULT 'Placed'
        CHECK (status IN (
            'Placed',
            'Confirmed',
            'Preparing',
            'Ready',
            'Accepted',
            'Out for Delivery',
            'Delivered',
            'Cancelled',
            'Rejected'
        )),

    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    delivered_at TEXT,

    FOREIGN KEY (customer_id)
        REFERENCES users(id) ON DELETE RESTRICT,

    FOREIGN KEY (restaurant_id)
        REFERENCES restaurants(id) ON DELETE RESTRICT
);


-- ==========================================
-- 6. ORDER ITEMS
-- Preserve the original item name and price
-- even if the menu changes later
-- ==========================================

CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,

    order_id INTEGER NOT NULL,
    menu_item_id INTEGER,

    item_name TEXT NOT NULL,
    unit_price REAL NOT NULL CHECK (unit_price >= 0),
    quantity INTEGER NOT NULL CHECK (quantity > 0),

    item_total REAL NOT NULL CHECK (item_total >= 0),

    FOREIGN KEY (order_id)
        REFERENCES orders(id) ON DELETE CASCADE,

    FOREIGN KEY (menu_item_id)
        REFERENCES menu_items(id) ON DELETE SET NULL
);


-- ==========================================
-- 7. DELIVERY ASSIGNMENTS
-- ==========================================

CREATE TABLE IF NOT EXISTS delivery_assignments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,

    order_id INTEGER NOT NULL UNIQUE,
    delivery_partner_id INTEGER,

    status TEXT NOT NULL DEFAULT 'Pending'
        CHECK (status IN (
            'Pending',
            'Accepted',
            'Picked Up',
            'Delivered',
            'Rejected'
        )),

    assigned_at TEXT,
    accepted_at TEXT,
    picked_up_at TEXT,
    delivered_at TEXT,

    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (order_id)
        REFERENCES orders(id) ON DELETE CASCADE,

    FOREIGN KEY (delivery_partner_id)
        REFERENCES users(id) ON DELETE SET NULL
);


-- ==========================================
-- 8. CONTENT ITEMS
-- Restaurant Content Studio
-- ==========================================

CREATE TABLE IF NOT EXISTS content_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,

    restaurant_id INTEGER NOT NULL,
    created_by INTEGER NOT NULL,

    title TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,

    excerpt TEXT NOT NULL,
    body TEXT NOT NULL,

    category TEXT NOT NULL,

    status TEXT NOT NULL DEFAULT 'draft'
        CHECK (status IN ('draft', 'published')),

    seo_title TEXT,
    seo_description TEXT,

    featured_image TEXT,

    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (restaurant_id)
        REFERENCES restaurants(id) ON DELETE CASCADE,

    FOREIGN KEY (created_by)
        REFERENCES users(id) ON DELETE RESTRICT
);


-- ==========================================
-- 9. PROMO CODES
-- ==========================================

CREATE TABLE IF NOT EXISTS promo_codes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,

    code TEXT NOT NULL UNIQUE,

    discount_type TEXT NOT NULL
        CHECK (discount_type IN ('percentage', 'fixed')),

    discount_value REAL NOT NULL CHECK (discount_value > 0),

    minimum_order REAL NOT NULL DEFAULT 0
        CHECK (minimum_order >= 0),

    maximum_discount REAL,

    is_active INTEGER NOT NULL DEFAULT 1
        CHECK (is_active IN (0, 1)),

    expires_at TEXT,

    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);


-- ==========================================
-- 10. INDEXES
-- Improve commonly used database queries
-- ==========================================

CREATE INDEX IF NOT EXISTS idx_users_role
ON users(role);

CREATE INDEX IF NOT EXISTS idx_restaurants_admin
ON restaurants(admin_user_id);

CREATE INDEX IF NOT EXISTS idx_menu_restaurant
ON menu_items(restaurant_id);

CREATE INDEX IF NOT EXISTS idx_menu_category
ON menu_items(category);

CREATE INDEX IF NOT EXISTS idx_orders_customer
ON orders(customer_id);

CREATE INDEX IF NOT EXISTS idx_orders_restaurant
ON orders(restaurant_id);

CREATE INDEX IF NOT EXISTS idx_orders_status
ON orders(status);

CREATE INDEX IF NOT EXISTS idx_delivery_partner
ON delivery_assignments(delivery_partner_id);

CREATE INDEX IF NOT EXISTS idx_content_restaurant
ON content_items(restaurant_id);

CREATE INDEX IF NOT EXISTS idx_content_status
ON content_items(status);
