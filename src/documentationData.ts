export interface DocItem {
  title: string;
  code?: string;
  description: string;
  fields?: { name: string; type: string; desc: string }[];
  endpoint?: string;
  method?: string;
  requestBody?: string;
  response?: string;
}

export const dbSchemaDoc = [
  {
    table: 'users',
    description: 'Holds registered user details and authorization roles.',
    fields: [
      { name: 'id', type: 'BIGINT (PK, AutoIncrement)', desc: 'Unique user identifier' },
      { name: 'name', type: 'VARCHAR(100)', desc: 'Full name of the user' },
      { name: 'mobile', type: 'VARCHAR(15) (Unique)', desc: 'Mobile number used for OTP authentication' },
      { name: 'email', type: 'VARCHAR(100) (Unique, Nullable)', desc: 'Email address of the user' },
      { name: 'password_hash', type: 'VARCHAR(255)', desc: 'BCrypt-hashed password' },
      { name: 'role', type: 'VARCHAR(20)', desc: "User authorization role ('CUSTOMER', 'ADMIN')" },
      { name: 'hub_points', type: 'INT', desc: 'Loyalty balance (HubPoints)' },
      { name: 'created_at', type: 'TIMESTAMP', desc: 'Creation timestamp' }
    ],
    sql: `CREATE TABLE users (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  mobile VARCHAR(15) NOT NULL UNIQUE,
  email VARCHAR(100) UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(20) DEFAULT 'CUSTOMER',
  hub_points INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);`
  },
  {
    table: 'categories',
    description: 'Product category lookup index.',
    fields: [
      { name: 'id', type: 'VARCHAR(50) (PK)', desc: 'Unique slug string identifier (e.g. "flour")' },
      { name: 'name', type: 'VARCHAR(100)', desc: 'Readable name of the category' },
      { name: 'image_url', type: 'VARCHAR(255)', desc: 'Cloudinary CDN link to the image' },
      { name: 'description', type: 'TEXT', desc: 'Category summary' }
    ],
    sql: `CREATE TABLE categories (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  image_url VARCHAR(255),
  description TEXT
);`
  },
  {
    table: 'products',
    description: 'CakeHub RAW e-commerce items catalog.',
    fields: [
      { name: 'id', type: 'VARCHAR(50) (PK)', desc: 'Product unique slug or UUID' },
      { name: 'category_id', type: 'VARCHAR(50) (FK -> categories)', desc: 'Associated product category' },
      { name: 'brand', type: 'VARCHAR(100)', desc: 'Manufacturer brand' },
      { name: 'name', type: 'VARCHAR(150)', desc: 'Name of the cake raw material' },
      { name: 'description', type: 'TEXT', desc: 'Long formatted description' },
      { name: 'price', type: 'DECIMAL(10,2)', desc: 'Regular display price before discount' },
      { name: 'discount_price', type: 'DECIMAL(10,2) (Nullable)', desc: 'Active promotion sale price' },
      { name: 'discount_percent', type: 'INT (Nullable)', desc: 'Visual badge helper' },
      { name: 'stock', type: 'INT', desc: 'Current units left in inventory' },
      { name: 'weight', type: 'VARCHAR(30)', desc: 'Product pricing package size (e.g. 500 g)' },
      { name: 'image_url', type: 'VARCHAR(255)', desc: 'Cloudinary CDN picture link' },
      { name: 'status', type: 'VARCHAR(30)', desc: "Stock states ('In Stock', 'Low Stock', 'Out of Stock')" },
      { name: 'rating', type: 'DECIMAL(3,2)', desc: 'Product average star rating' },
      { name: 'reviews_count', type: 'INT', desc: 'Total customers review counts' }
    ],
    sql: `CREATE TABLE products (
  id VARCHAR(50) PRIMARY KEY,
  category_id VARCHAR(50) NOT NULL,
  brand VARCHAR(100) NOT NULL,
  name VARCHAR(150) NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL,
  discount_price DECIMAL(10,2),
  discount_percent INT,
  stock INT NOT NULL DEFAULT 0,
  weight VARCHAR(30) NOT NULL,
  image_url VARCHAR(255),
  status VARCHAR(30) DEFAULT 'In Stock',
  rating DECIMAL(3,2) DEFAULT 0.0,
  reviews_count INT DEFAULT 0,
  FOREIGN KEY (category_id) REFERENCES categories(id)
);`
  },
  {
    table: 'addresses',
    description: 'User delivery coordinates.',
    fields: [
      { name: 'id', type: 'BIGINT (PK, AutoIncrement)', desc: 'Unique address serial code' },
      { name: 'user_id', type: 'BIGINT (FK -> users)', desc: 'Associated customer' },
      { name: 'name', type: 'VARCHAR(100)', desc: "Receiver's full name" },
      { name: 'mobile', type: 'VARCHAR(15)', desc: 'Contact phone for delivery agents' },
      { name: 'address_line', type: 'VARCHAR(255)', desc: 'Apartment, building, and street line details' },
      { name: 'city', type: 'VARCHAR(100)', desc: 'City (e.g. Gurugram)' },
      { name: 'state', type: 'VARCHAR(100)', desc: 'State (e.g. Haryana)' },
      { name: 'pincode', type: 'VARCHAR(10)', desc: 'Postal PIN code verification' },
      { name: 'type', type: 'VARCHAR(20)', desc: "Address tag ('HOME', 'WORK', 'OTHER')" }
    ],
    sql: `CREATE TABLE addresses (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NOT NULL,
  name VARCHAR(100) NOT NULL,
  mobile VARCHAR(15) NOT NULL,
  address_line VARCHAR(255) NOT NULL,
  city VARCHAR(100) NOT NULL,
  state VARCHAR(100) NOT NULL,
  pincode VARCHAR(10) NOT NULL,
  type VARCHAR(20) DEFAULT 'HOME',
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);`
  },
  {
    table: 'orders',
    description: 'Contains header information for purchases.',
    fields: [
      { name: 'id', type: 'VARCHAR(50) (PK)', desc: 'Unique order string (e.g. ORD-2024-8454)' },
      { name: 'user_id', type: 'BIGINT (FK -> users)', desc: 'Purchasing customer' },
      { name: 'address_id', type: 'BIGINT (FK -> addresses)', desc: 'Assigned shipping coordinate' },
      { name: 'delivery_slot', type: 'VARCHAR(50)', desc: 'Chosen timeline (e.g. "Standard (Same Day)")' },
      { name: 'total_amount', type: 'DECIMAL(10,2)', desc: 'Net cost paid after coupons' },
      { name: 'discount_amount', type: 'DECIMAL(10,2)', desc: 'Applied coupon saving amount' },
      { name: 'coupon_applied', type: 'VARCHAR(50) (Nullable)', desc: 'Reference to applied coupon code' },
      { name: 'payment_method', type: 'VARCHAR(30)', desc: "Payment type ('UPI', 'CARD', 'COD')" },
      { name: 'payment_status', type: 'VARCHAR(30)', desc: "Razorpay state ('PENDING', 'PAID', 'FAILED')" },
      { name: 'order_status', type: 'VARCHAR(40)', desc: "Delivery trackers ('PLACED', 'CONFIRMED', 'PROCESSING', 'DELIVERED')" },
      { name: 'created_at', type: 'TIMESTAMP', desc: 'Placed timestamp' }
    ],
    sql: `CREATE TABLE orders (
  id VARCHAR(50) PRIMARY KEY,
  user_id BIGINT NOT NULL,
  address_id BIGINT NOT NULL,
  delivery_slot VARCHAR(50) NOT NULL,
  total_amount DECIMAL(10,2) NOT NULL,
  discount_amount DECIMAL(10,2) DEFAULT 0.0,
  coupon_applied VARCHAR(50),
  payment_method VARCHAR(30) DEFAULT 'UPI',
  payment_status VARCHAR(30) DEFAULT 'PENDING',
  order_status VARCHAR(40) DEFAULT 'PLACED',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (address_id) REFERENCES addresses(id)
);`
  },
  {
    table: 'order_items',
    description: 'Cart purchase snapshot matching products with orders.',
    fields: [
      { name: 'id', type: 'BIGINT (PK, AutoIncrement)', desc: 'Item row sequence' },
      { name: 'order_id', type: 'VARCHAR(50) (FK -> orders)', desc: 'Associated sale header' },
      { name: 'product_id', type: 'VARCHAR(50) (FK -> products)', desc: 'Associated database product' },
      { name: 'quantity', type: 'INT', desc: 'Units purchased' },
      { name: 'price', type: 'DECIMAL(10,2)', desc: 'Individual snapshot price at sale time' }
    ],
    sql: `CREATE TABLE order_items (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  order_id VARCHAR(50) NOT NULL,
  product_id VARCHAR(50) NOT NULL,
  quantity INT NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id)
);`
  }
];

export const springBootApiDoc = [
  {
    category: 'Authentication API',
    endpoints: [
      {
        endpoint: '/api/auth/register',
        method: 'POST',
        desc: 'Register a new customer account securely.',
        payload: `{
  "name": "Arjun Sharma",
  "mobile": "9846096707",
  "email": "arjun@gmail.com",
  "password": "hashed_password"
}`,
        response: `{
  "success": true,
  "message": "User registered successfully",
  "userId": "usr_94812"
}`
      },
      {
        endpoint: '/api/auth/login-mobile',
        method: 'POST',
        desc: 'Initiate OTP request for phone login validation.',
        payload: `{ "mobile": "9846096707" }`,
        response: `{
  "success": true,
  "message": "OTP sent successfully to +91 98460 96707"
}`
      },
      {
        endpoint: '/api/auth/verify-otp',
        method: 'POST',
        desc: 'Verify OTP code and retrieve standard Spring Security JWT.',
        payload: `{ "mobile": "9846096707", "otp": "123456" }`,
        response: `{
  "accessToken": "eyJhbGciOiJIUzI1NiIsIn...",
  "refreshToken": "eyJhbGciOiJIUzI1N...",
  "user": {
    "id": 12,
    "name": "Arjun Sharma",
    "mobile": "+91 98765 43210",
    "role": "CUSTOMER"
  }
}`
      }
    ]
  },
  {
    category: 'Store Products Catologue API',
    endpoints: [
      {
        endpoint: '/api/categories',
        method: 'GET',
        desc: 'Retrieve active service categories indexing Flour, Dairy, Packaging, etc.',
        response: `[
  { "id": "flour", "name": "Flour & Grains", "imageUrl": "https://..." }
]`
      },
      {
        endpoint: '/api/products',
        method: 'GET',
        desc: 'Fetch full Catalog products with live inventories and optional category search filters.',
        response: `[
  { "id": "maida_1", "name": "All Purpose Flour (Maida)", "price": 220, "stock": 8 }
]`
      },
      {
        endpoint: '/api/products/{id}',
        method: 'GET',
        desc: 'Fetch specific detailed specs, ingredients, rating, and customer review bundles.',
        response: `{
  "id": "maida_1",
  "name": "All Purpose Flour (Maida)",
  "reviews": [
    { "author": "Priya M.", "stars": 5, "comment": "Excellent quality flour..." }
  ]
}`
      }
    ]
  },
  {
    category: 'E-commerce Purchase Checkout API',
    endpoints: [
      {
        endpoint: '/api/orders',
        method: 'POST',
        desc: 'Submit user basket and lock Razorpay payment order references backend side.',
        payload: `{
  "addressId": "addr_1",
  "deliverySlot": "Standard (Same Day)",
  "couponCode": "CAKE10",
  "paymentMethod": "UPI",
  "items": [
    { "productId": "cocoa_1", "quantity": 2 }
  ]
}`,
        response: `{
  "orderId": "ORD-2024-8454",
  "totalAmount": 1190.00,
  "razorpayOrderId": "order_OkJdB84v9WlCda",
  "paymentStatus": "PENDING"
}`
      },
      {
        endpoint: '/api/orders/verify-payment',
        method: 'POST',
        desc: 'Verify Web Signature from Razorpay API on success client landing, then commit the order state as CONFIRMED.',
        payload: `{
  "orderId": "ORD-2024-8454",
  "razorpaySignature": "9a8fcf283d78daec...",
  "razorpayPaymentId": "pay_PlKjG58vnKa827"
}`,
        response: `{
  "success": true,
  "status": "CONFIRMED",
  "message": "Payment verified and order created."
}`
      },
      {
        endpoint: '/api/orders/customer/{userId}',
        method: 'GET',
        desc: "Fetch historic order indexes with current timeline track stages.",
        response: `[
  { "id": "ORD-2024-8454", "amount": 1190.0, "status": "CONFIRMED" }
]`
      }
    ]
  },
  {
    category: 'Admin Control Panels API',
    endpoints: [
      {
        endpoint: '/api/admin/products',
        method: 'POST',
        desc: 'Add a new raw material to CakeHub. Restrict to Admin ROLE JWTs only.',
        payload: `{ "categoryId": "flour", "name": "Almond Flour", "price": 950.0, "stock": 15 }`,
        response: `{ "id": "almond_flour", "name": "Almond Flour", "status": "CREATED" }`
      },
      {
        endpoint: '/api/admin/orders/{id}/status',
        method: 'PATCH',
        desc: "Advance order delivery track schedules (CONFIRMED -> PROCESSING -> OUT_FOR_DELIVERY -> DELIVERED) and fire SSE / FCM real-time updates.",
        payload: `{ "status": "OUT_FOR_DELIVERY" }`,
        response: `{ "id": "ORD-2024-8454", "newStatus": "OUT_FOR_DELIVERY" }`
      }
    ]
  }
];

export const navigationFlowDoc = `--- HubVerse Super App React Native Navigation Architecture ---

RootStack (createNativeStackNavigator)
 ├── SplashScreen (Page 37) (Pre-Auth Load)
 ├── AuthenticationStack (createNativeStackNavigator)
 │    ├── LoginScreen (Page 36 - 38) (Phone + Google Social)
 │    └── OtpVerificationScreen (Page 35) (6-digit keypad)
 ├── ServiceSelectionDashboard (Page 31 - 34) (Choose CakeHub vs RentHub COMING)
 └── MainTabNavigator (createBottomTabNavigator) (Client Navigation Workspace)
      ├── HomeStack (createNativeStackNavigator)
      │    ├── CakeHubHomeScreen (Page 30) (Flash sales, Recommended)
      │    ├── CategoriesScreen (Page 31) (Grid of Flour, Dairy, Sweets)
      │    ├── ProductListingScreen (Page 16 - 17) (Pills scrolling, Sorting filter sheet)
      │    └── ProductDetailScreen (Page 13 - 15) (Interactive sliding pics, spec expansion)
      ├── CartStack (createNativeStackNavigator)
      │    ├── MyCartScreen (Page 11 - 12) (Coupon panel apply, quantity meters)
      │    ├── CheckoutScreen (Page 10) (Address select, slot choice, Place Order trigger)
      │    ├── RazorpayModal (Page 1 - 3) (Secured interface mockup)
      │    └── OrderConfirmScreen (Page 5) (Nice check animation, Address details)
      ├── WishlistScreen (Page 26) (Saved favorites item indexing)
      ├── AlertsScreen (Page 28) (Notifications list - Delivery schedules advances)
      └── ProfileStack (createNativeStackNavigator)
           ├── ProfileDashboard (Page 25) (User stats card, Hubpoints redeem ledger)
           ├── SavedAddressesScreen (Manage shipping lines)
           ├── SettingsScreen (Page 18 - 19) (Push options toggle, Delete account option)
           └── AdminDashboardStack (Page 20 - 23) (ADMIN MODE SWITCH - Overview metrics, Orders, Inventory)`;

export const folderStructureDoc = `HubVerse /
 ├── mobile-app /                     # React Native Customer Mobile App
 │    ├── assets /                    # Visual icons, splash loading graphics
 │    ├── src /
 │    │    ├── components /           # Button, ProductCard, SimulatedHeader, TextFields
 │    │    ├── screen /
 │    │    │    ├── auth /            # LoginScreen, OtpScreen
 │    │    │    ├── store /           # CakeHubHome, CatalogList, ProductDetail
 │    │    │    ├── checkout /        # CartScreen, CheckoutScreen, RazorpayView, OrderSuccess
 │    │    │    └── profile /         # MyProfile, SavedAddresses, Settings, TrackOrder
 │    │    ├── navigation /           # MainTabNavigator, RootStack, AppRoutes
 │    │    ├── store /                # Redux Toolkit (slices for Auth, Cart, Products)
 │    │    ├── services /             # Axios integration with REST endpoints + Cloudinary client
 │    │    └── constants /            # Theme colors, static config, API keys
 │
 ├── backend-api /                    # Java Spring Boot Backend Engine
 │    ├── src / main / java / com / hubverse /
 │    │    ├── config /               # WebMvcConfig, SpringSecurityConfig, JWTUtils
 │    │    ├── controller /           # AuthController, ProductController, OrderController, AdminController
 │    │    ├── entity /               # UsersTable, ProductsTable, CategoryEntity, OrdersTable
 │    │    ├── dto /                  # LoginRequest, OrderPayload, ProductsDTO, PaymentResponse
 │    │    ├── repository /           # UserRepository, ProductRepository, OrderRepository, AddressRepository
 │    │    ├── service /              # BaseAuthService, ProductService, OrderPaymentService, NotificationService
 │    │    └── exception /            # GlobalExceptionHandler, ResourceNotFoundException
 │    └── src / main / resources /
 │         ├── application-dev.yml    # Database username credentials (MySql) + JWT keys
 │         └── db / migration /       # Flyway or Liquibase initial DB schemas SQL migrations
 │
 └── admin-panel /                    # React Web App Board Dashboard (Vercel)
      ├── public /
      └── src /
           ├── components /           # Sidebar navbar rails, metric cards, charts
           ├── views /                # OverviewView, OrdersManager, InventoryManager
           └── store /                # React Context / Zustand global states`;

export const stateManagementDoc = `HubVerse App State Management Architecture (Redux Toolkit + RTK Query Async)

Store Configuration:
  - ConfigureStore() bundling reducers for global operations with active local storage persistence.

Slices (Slices of Redux State):
  1. AuthSlice:
     - State: { user, jwtToken, refreshToken, authenticatedCode, loadingState }
     - Thunks: authenticateMobilePasscode(), refreshExpiredSecurityJWT(), logoutSession()
  2. CartSlice:
     - State: { cartItems: [ { productId, quantity } ], activeCoupon: "CAKE10" }
     - Actions: appendToCart(), dropQuantityUnit(), applyCouponVoucher(), clearCartState()
  3. ProductSlice:
     - State: { activeCategory: "All", productsList: [], filters: { ratingScore, sortOrder } }
     - Thunks: fetchCatalogueItemsAsync(), addNewInventories()
  4. OrderSlice:
     - State: { ordersHistory: [], currentTrackingOrder: OrderSchema }
     - Actions: addCompletedOrder(), patchOrderDeliveryTimeline()`;

export const developmentRoadmapDoc = `--- 8-Week Production Launch Development Roadmap Plan ---

Week 1: Database & Relational MySQL Schemas setup
  - Define table layouts for users, addresses, products, orders, order items, and notifications.
  - Setup Spring Boot Initial boilerplate with JPA, Entities mapping, and MySQL Drivers.
  - Seed baseline categories data (Flour, Dairy, Sugar, Toppers, Packaging).

Week 2: Spring Boot Authentication & JWT Security
  - Establish Spring Security filters, password encoders, and custom UserDetailsService interface.
  - Write JWT token generation utilities with security claims, signatures, and expiration claims.
  - Setup Mock SMS dispatch module to handle Simulated OTP credentials validation triggers safely.

Week 3: Catalogue APIs & Spring Boot CRUD controllers
  - Model JPA query lookups for products filtering by category slugs and pricing index.
  - Write standard endpoints for customer product browsing /api/products, category directories.
  - Create secure Admin API lines with JWT Role validations (hasRole("ADMIN")) for products adding/deleting.

Week 4: Mobile Cart Logic, Layout structures & Redux Slices write-up
  - Initialize Expo / React Native environment in Javascript structure.
  - Design Bottom Tab Navigations layouts with nice purple header tags and active state indicators.
  - Write local Redux Toolkit Cart state engine representing addToCart, deleteFromCart, applyCoupon.

Week 5: spring-boot-razorpay payment order pipelines
  - Configure Razorpay API SDK credentials within Spring Boot server files lazily.
  - Build Order endpoint (/api/orders) that receives order items, counts costs, verifies discounts, and requests order creation on Razorpay SDK.
  - Return compiled razorpayOrderId directly to client mobile pipelines.

Week 6: React Native Screen Design & Razorpay Gateway Checkout
  - Complete Mobile checkout displays displaying Address Management lists, slot options, fees summaries.
  - Frame Razorpay UI webview inside React Native that registers payment clicks.
  - Return payment payload signatures, and issue POST request to backend verify-payment interface.

Week 7: Cloudinary CDN Storage setup & Admin web development
  - Connect Cloudinary cloud credentials server-side. Store images with optimized URLs.
  - Build Admin Web app with responsive overview counts (sales, low-stock warnings, orders listing).
  - Add simple interactive Status controllers to push advanced Order statuses (Out for Delivery).

Week 8: Play Store packaging, beta trials & deployments
  - Build React Native release APK bundles using EAS Build tools (Expo Application Services).
  - Deploy Spring Boot backend jars and DB schema direct into Railway, Render, or GCP containers.
  - Distribute Google Play Beta Test link tracks directly to pilot bakery users!`;
