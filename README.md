<div align="center">
  <img src="frontend/public/brandlogo.jpg" alt="Mahera Fashion logo" width="180" />

  # Mahera Fashion

  **A full-stack women's & modest fashion e-commerce platform for Bangladesh**

  A modern lucid-glass storefront, customer portal, and full-control administration system powered by **Next.js 16, React 19, TypeScript, Node.js, Express 5, MongoDB, Cloudinary, and Nodemailer**.

  **Live Storefront:** [maherafashion.com](https://maherafashion.com) · **API Server:** [mahera-fashion-spideytech.vercel.app](https://mahera-fashion-spideytech.vercel.app)

  **Developed & Managed by Md. Masum Billah**  
  **Lead Engineer — SpideyTech**
</div>

---

## Contents

- [About the project](#about-the-project)
- [Features](#features)
- [Technology stack](#technology-stack)
- [System architecture](#system-architecture)
- [MongoDB data model and ER diagrams](#mongodb-data-model-and-er-diagrams)
- [Data flow architecture](#data-flow-architecture)
  - [Level 0: system context](#level-0-system-context)
  - [Level 1: application processes and data stores](#level-1-application-processes-and-data-stores)
  - [Catalog browsing, live search, wishlist, and cart](#catalog-browsing-live-search-wishlist-and-cart)
  - [Authentication, email OTP, and role separation](#authentication-email-otp-and-role-separation)
  - [Checkout, payments, auto-account, and inventory](#checkout-payments-auto-account-and-inventory)
  - [Order tracking and customer account history](#order-tracking-and-customer-account-history)
  - [Admin management, courier dispatch, analytics, and image pipeline](#admin-management-courier-dispatch-analytics-and-image-pipeline)
  - [Serverless startup, MongoDB connection caching, and seeding](#serverless-startup-mongodb-connection-caching-and-seeding)
- [API reference](#api-reference)
- [Project structure](#project-structure)
- [Local development](#local-development)
- [Implementation notes and production checklist](#implementation-notes-and-production-checklist)
- [Development and management](#development-and-management)
- [License](#license)

---

## About the project

**Mahera Fashion** is a full-stack Bangladeshi women's and modest fashion e-commerce platform designed with a responsive **Lucid Glass (glassmorphism)** aesthetic and a native-app-like mobile experience (floating bottom navigation bars, slide-out cart drawer, live search overlay, and PWA installability). Prices are managed in **Bangladeshi Taka (BDT)** with admin-configurable inside-Dhaka, outside-Dhaka, and free-shipping thresholds.

> **Documentation scope:** Every diagram, schema, endpoint, and storage key below reflects the **exact current implementation** in this repository. The backend is a single Express 5 REST API (Vercel serverless compatible) backed by MongoDB/Mongoose 9, Cloudinary + Sharp WebP optimization, and Nodemailer SMTP.

---

## Features

**Customer-facing storefront**

- **Lucid Glass responsive storefront & PWA:** Mobile-first floating bottom app bar, installable Web App Manifest (`manifest.webmanifest`), custom brand icons, dynamic OpenGraph/Twitter metadata, `robots.txt`, `sitemap.xml`, and JSON-LD structured data (`Organization`, `WebSite`, `Product`).
- **Instant Live Search Overlay (`Ctrl+K` / `Cmd+K`):** Debounced real-time product search, recent searches, quick category chips, and trending recommendations.
- **Rich Product Experience:** Multi-image product gallery (up to 10 photos) with desktop hover-zoom, mobile swipe, fullscreen pan/zoom lightbox, size/color selectors, and an optional per-product **Size Chart modal** (chest, length, weight).
- **Slide-out Cart Drawer & Wishlist:** Persistent shopping bag (`localStorage`) with live free-shipping progress bar, plus Wishlist syncing automatically between guest `localStorage` and MongoDB upon sign-in.
- **Frictionless Checkout & Payments:** Server-verified pricing and stock, automatic customer account creation with emailed welcome credentials on guest checkout, Cash on Delivery (COD), and **manual** bKash/Nagad payment instructions with Transaction ID and Cloudinary screenshot proof upload.
- **Email OTP Authentication & Account Portal:** Registration with 6-digit Nodemailer email OTP verification, OTP password reset, `httpOnly` JWT access/refresh cookie sessions, saved address book, and order history (`/account`).
- **Live Order Tracking (`/track-order`):** Step-by-step order timeline (`Pending` -> `Confirmed` -> `Processing` -> `Shipped` -> `Delivered`) plus courier tracking code display via Order Number + Phone Number verification.
- **Customer Support & Marketing:** Admin-controlled floating round WhatsApp chat button, interactive Contact form (emailed via Nodemailer), About Us page with Facebook Page & Instagram showcase, FAQ accordion, and Meta Pixel + server-side Meta Conversions API (CAPI) event deduplication.

**Administration panel (`/admin`)**

- **Formally Separated Admin Portal:** Dedicated `/admin/login` route authenticating exclusively against `POST /api/v1/auth/admin/login` with role-guarded `AdminShell` and mobile bottom app bar + "More" sheet.
- **Dashboard & Sales Analytics:** KPI summary cards, interactive 7-day / 30-day revenue & order bar chart (tap/hover inspection), top-selling products, recent orders, and low-stock alerts.
- **Products & Size Chart Builder:** Full CRUD with up to 10 optimized images per product, quick-toggle Featured/Active flags, and an editable per-product Size Chart builder (with Kurti/3-Piece & Abaya presets and on/off toggle).
- **Automated Image Optimizer Pipeline:** Client-side canvas pre-optimization plus server-side **Sharp** WebP resizing/compression before uploading to **Cloudinary** (automatically deleting old Cloudinary assets on product/category removal).
- **Orders, Manual Payment Verification & Courier Dispatch:** Filter/search orders, inspect customer bKash/Nagad Transaction IDs and payment screenshots in a lightbox, 1-click Approve/Reject payment, assign **Steadfast / Pathao / Sundarban / RedX** consignment & tracking codes, export bulk **Courier CSV**, and print **A4 Customer Invoices** or **4x6 Thermal Courier Parcel Labels**.
- **Categories, Users & 7-Tab Site Settings:** Manage category images, user roles/block status, and live storefront settings (Brand & Announcement Bar, Hero Banner, Promo Banner, Delivery Fees, bKash/Nagad Numbers, About Us Photo/Story, and Contact/WhatsApp/Social links).

---

## Technology stack

| Layer | Implementation |
| --- | --- |
| Frontend | Next.js 16.5 (App Router, Turbopack, Cache Components), React 19, TypeScript |
| Styling & UI | Tailwind CSS 4, Lucid Glass utility system, custom inline SVG icon kit, Google Fonts (`Geist`, `Cormorant Garamond`) |
| Client State | React Context (`AuthProvider`, `CartProvider`, `WishlistProvider`) + `useSyncExternalStore` over `localStorage` |
| Backend | Node.js (ES Modules), Express 5.3 REST API (`/api/v1`), Helmet, Morgan, `express-rate-limit` |
| Database | MongoDB Atlas / MongoDB, Mongoose 9.13 with serverless connection caching |
| Authentication | Dual JWT (`accessToken` + `refreshToken`) in `httpOnly` cookies with silent middleware rotation, `bcryptjs` password/OTP hashing |
| Media & Optimization | Multer memory upload (15 MB limit), client canvas pre-resize, server **Sharp** WebP optimizer, **Cloudinary** CDN |
| Email & OTP | Nodemailer 10 SMTP (HTML OTP verification, password reset, order confirmation + auto-account credentials, contact inquiries) |
| Analytics & Ads | Meta Pixel (browser `fbq`) + Vercel-compatible Next.js Route Handler (`/api/meta-capi`) for deduplicated Meta Conversions API |
| Payments & Logistics | COD; manual bKash & Nagad proof workflow; Steadfast, Pathao, Sundarban, RedX dispatch slips & CSV export |

---

## System architecture

The Next.js 16 frontend communicates with the Express 5 REST API using credentialed `fetch` (`credentials: "include"`) for `httpOnly` JWT cookies. Next.js also hosts a server-side `/api/meta-capi` Route Handler for privacy-safe SHA-256 hashed Meta Conversions API events. On the backend, Mongoose reads and writes MongoDB documents, Sharp + Cloudinary handle media optimization/storage, and Nodemailer sends transactional emails over SMTP.

```mermaid
flowchart LR
    Shopper["Customer / Shopper"]
    Admin["Store Administrator"]

    subgraph Browser["Browser + Next.js 16 / React 19 (Vercel)"]
        Pages["Storefront, Search Overlay,<br/>Cart Drawer, Checkout, Account,<br/>Track Order, Admin Panel"]
        Stores["AuthProvider, CartProvider,<br/>WishlistProvider"]
        LocalStorage[("Browser localStorage<br/>cart, guest wishlist,<br/>recent searches")]
        Pixel["Meta Pixel (fbq)"]
        CapiRoute["Next.js Route Handler<br/>POST /api/meta-capi"]
        Pages --- Stores
        Stores <--> LocalStorage
        Pages --> Pixel
        Pages --> CapiRoute
    end

    subgraph Server["Node.js + Express 5 REST API (Vercel Serverless)"]
        API["/api/v1/auth, /products, /categories,<br/>/orders, /users, /settings,<br/>/upload, /admin, /contact"]
        Guards["JWT Cookie Middleware<br/>protect / optionalAuth / requireAdmin"]
        Sharp["Sharp WebP Image Optimizer"]
        ODM["Mongoose 9 Models<br/>(cached connection)"]
        API --> Guards
        API --> Sharp
        API --> ODM
    end

    DB[("MongoDB<br/>users, categories, products,<br/>orders, sitesettings")]
    Cloudinary["Cloudinary CDN"]
    SMTP["Nodemailer SMTP Server"]
    MetaGraph["Meta Graph API<br/>Conversions API"]
    WhatsApp["WhatsApp Web / App<br/>(wa.me deep link)"]
    Wallet["bKash / Nagad App<br/>(manual transfer only)"]

    Shopper --> Pages
    Admin --> Pages
    Pages <-->|"JSON REST + httpOnly JWT cookies"| API
    ODM <--> DB
    Sharp -->|"Optimized WebP buffer"| Cloudinary
    Cloudinary -->|"Secure URL + publicId"| API
    API -->|"OTP, Order Receipt, Contact Email"| SMTP
    CapiRoute -->|"Hashed server events (shared event_id)"| MetaGraph
    Shopper -.->|"Direct inquiry link"| WhatsApp
    Shopper -.->|"Manual transfer outside app"| Wallet
```

**Trust boundaries:** Authentication tokens are stored in `httpOnly` cookies (`SameSite=None; Secure` over HTTPS), preventing client JavaScript token theft. Pricing, stock availability, and delivery charges are recalculated and verified on the server during checkout. Cloudinary API secrets, SMTP credentials, and `META_CAPI_ACCESS_TOKEN` remain strictly server-side. **There is no live bKash/Nagad payment gateway API or automatic transaction verification.**

---

## MongoDB data model and ER diagrams

The application defines **five persisted Mongoose models**: `User`, `Category`, `Product`, `Order`, and `SiteSettings` (with a shared reusable `imageSchema` storing `{ url, publicId }`).

### ER diagram 1: users, categories, products, and orders

This is a **logical ER diagram over MongoDB documents**. `ADDRESS`, `SIZE_CHART_ROW`, `ORDER_ITEM`, `SHIPPING_ADDRESS`, `PAYMENT_PROOF`, and `COURIER_INFO` are **embedded subdocuments** inside their parent documents, not standalone MongoDB collections.

```mermaid
erDiagram
    USER ||--o{ ADDRESS : "embeds addresses[]"
    USER o|--o{ PRODUCT : "references in wishlist[]"
    USER o|--o{ ORDER : "places (optional user ref)"
    CATEGORY ||--o{ PRODUCT : "categorizes (category ref)"
    CATEGORY o|--o{ CATEGORY : "optional parent ref"
    PRODUCT ||--o{ SIZE_CHART_ROW : "embeds sizeChart.rows[]"
    ORDER ||--|{ ORDER_ITEM : "embeds items[]"
    PRODUCT ||--o{ ORDER_ITEM : "referenced by product ref"
    ORDER ||--|| SHIPPING_ADDRESS : "embeds shippingAddress"
    ORDER ||--o| PAYMENT_PROOF : "embeds paymentProof"
    ORDER ||--o| COURIER_INFO : "embeds courier"

    USER {
        ObjectId _id PK
        string name
        string email UK
        string password "bcrypt hash (select: false)"
        string phone
        string role "user or admin"
        object avatar "url, publicId"
        boolean isVerified
        boolean isBlocked
        ObjectId_array wishlist FK "Product refs"
        object otp "hashed code, expiresAt, purpose"
        datetime createdAt
        datetime updatedAt
    }

    ADDRESS {
        ObjectId _id PK "embedded subdocument"
        string label "Home / Office"
        string fullName
        string phone
        string division
        string district
        string area
        string addressLine
        boolean isDefault
    }

    CATEGORY {
        ObjectId _id PK
        string name UK
        string slug UK
        string description
        object image "url, publicId"
        ObjectId parent FK "optional Category ref"
        boolean isActive
        datetime createdAt
        datetime updatedAt
    }

    PRODUCT {
        ObjectId _id PK
        string name
        string slug UK
        string description
        ObjectId category FK "required Category ref"
        string brand
        number price "BDT"
        number discountPrice "nullable BDT"
        object_array images "url, publicId"
        string_array sizes
        boolean sizeChart_enabled
        string sizeChart_unit "inches or cm"
        string sizeChart_note
        string_array colors
        string fabric
        number stock
        string sku UK "sparse"
        string_array tags
        boolean isFeatured
        boolean isActive
        number ratings_average
        number ratings_count
        number sold
        datetime createdAt
        datetime updatedAt
    }

    SIZE_CHART_ROW {
        string size
        string length
        string weight
        string chest
    }

    ORDER {
        ObjectId _id PK
        string orderNumber UK "MF-..."
        ObjectId user FK "nullable User ref"
        string paymentMethod "cod, bkash, nagad, card"
        string paymentStatus "pending, paid, failed, refunded"
        string orderStatus "pending through cancelled"
        number subtotal
        number shippingFee
        number discount
        number total
        string note
        datetime createdAt
        datetime updatedAt
    }

    ORDER_ITEM {
        ObjectId product FK "Product ref"
        string name
        string image
        number price
        number quantity
        string size
        string color
    }

    SHIPPING_ADDRESS {
        string fullName
        string phone
        string division
        string district
        string area
        string addressLine
    }

    PAYMENT_PROOF {
        string senderNumber
        string transactionId
        object screenshot "url, publicId"
    }

    COURIER_INFO {
        string provider "steadfast, pathao, sundarban, redx, own"
        string consignmentId
        string trackingCode
        string note
    }
```

### ER diagram 2: global site settings

`SiteSettings` is a singleton configuration document enforced by a unique `key: "default"` index. All storefront copy, banners, delivery rates, manual MFS numbers, WhatsApp settings, and About Us content are edited live from `/admin/settings`.

```mermaid
erDiagram
    SITE_SETTINGS {
        ObjectId _id PK
        string key UK "default"
        string storeName
        string tagline
        string announcement
        object logo "url, publicId"
        object hero "eyebrow, title, highlight, subtitle, CTAs, image"
        object promo "isActive, eyebrow, title, highlight, subtitle, CTA"
        number shipping_insideDhaka
        number shipping_outsideDhaka
        number shipping_freeShippingThreshold
        string payment_bkashNumber
        string payment_bkashType
        string payment_bkashNote
        string payment_nagadNumber
        string payment_nagadType
        string payment_nagadNote
        string contact_phone
        string contact_whatsapp
        boolean contact_whatsappEnabled
        string contact_whatsappMessage
        string contact_email
        string contact_address
        string contact_facebook
        string contact_instagram
        object about "eyebrow, title, story, mission, image"
        datetime createdAt
        datetime updatedAt
    }
```

### Relationship and persistence rules

| Data | Storage Location | Relationship / Behavior |
| --- | --- | --- |
| Customer & admin accounts | MongoDB `users` | `role: "user"` or `"admin"`; passwords and 6-digit OTPs are stored as `bcryptjs` hashes (`select: false`). |
| Categories | MongoDB `categories` | Referenced by `Product.category` (`ObjectId`); supports optional self-referencing `parent`. |
| Products & size charts | MongoDB `products` | Linked to `Category`; embeds `images[]` and optional `sizeChart.rows[]`; full-text indexed on `name`, `description`, `tags`. |
| Orders | MongoDB `orders` | Auto-generates unique `MF-*` order number; links to `User` (logged-in or auto-created at checkout); embeds `items[]`, `shippingAddress`, `paymentProof`, and `courier`. |
| Site configuration | MongoDB `sitesettings` | Singleton document keyed by `key: "default"`; auto-bootstrapped if absent. |
| Authentication session | **HTTP-only cookies** | `accessToken` + `refreshToken` managed by Express (`cookie-parser`); rotated silently when access token expires. |
| Shopping cart | **Browser `localStorage`** | Key `mahera_fashion_cart_v1`; client-side persistence synced across tabs via `storage` events. |
| Wishlist | **Hybrid `localStorage` + MongoDB** | Guest key `mahera_fashion_wishlist_v1`; merged and persisted in `users.wishlist[]` once signed in. |
| Recent searches | **Browser `localStorage`** | Key `mahera_recent_searches_v1` (up to 5 recent terms in the Search Overlay). |
| Product, category, banner & proof images | **Cloudinary CDN** | Optimized to WebP by Sharp before upload; MongoDB stores `{ url, publicId }` only. |

### Important model values

- **Order status:** `pending`, `confirmed`, `processing`, `shipped`, `delivered`, `cancelled`.
- **Payment status:** `pending`, `paid`, `failed`, `refunded`.
- **Payment method:** `cod`, `bkash`, `nagad`, `card` (storefront checkout exposes `cod`, `bkash`, `nagad`).
- **Courier provider:** `""` (unassigned), `steadfast`, `pathao`, `sundarban`, `redx`, `own`.
- **User role:** `user`, `admin`.
- **OTP purpose:** `verify` (account email verification), `reset` (password reset).

---

## Data flow architecture

All diagrams below document the **implemented** request and data flows across the storefront, backend API, external services, and admin panel. Dashed lines denote out-of-band customer actions (manual bKash/Nagad transfer or opening WhatsApp).

### Level 0: system context

```mermaid
flowchart LR
    Customer["Customer"]
    Admin["Administrator"]
    App["Mahera Fashion Platform<br/>Next.js 16 Frontend + Express 5 API"]
    Database[("MongoDB")]
    Media["Cloudinary CDN"]
    Email["Nodemailer SMTP"]
    Meta["Meta Pixel & Conversions API"]
    Payment["External bKash / Nagad Wallet"]
    Courier["Steadfast / Pathao / Sundarban<br/>(CSV & Printable Slips)"]

    Customer -->|"Browse, search, wishlist, cart, checkout, OTP auth, track"| App
    App -->|"Storefront UI, receipts, live order status"| Customer
    Admin -->|"Manage catalog, orders, payments, couriers, settings"| App
    App -->|"Analytics, invoices, 4x6 parcel labels, CSV exports"| Admin
    App <-->|"Read / write documents"| Database
    App <-->|"Sharp WebP upload & delete / CDN URLs"| Media
    App -->|"OTP, order receipt, contact emails"| Email
    App -->|"Deduplicated conversion events"| Meta
    Customer -.->|"Optional manual MFS transfer"| Payment
    Admin -.->|"Bulk CSV upload & printed parcel slips"| Courier
```

### Level 1: application processes and data stores

```mermaid
flowchart TB
    Customer["Customer Browser"]
    Admin["Admin Browser"]

    P1["P1 Storefront, Catalog & Live Search"]
    P2["P2 Auth, Email OTP & Profile"]
    P3["P3 Cart Drawer & Wishlist Sync"]
    P4["P4 Checkout, Server Pricing & Proof Upload"]
    P5["P5 Order Tracking & Account History"]
    P6["P6 Admin CRUD, Payments, Couriers & Invoices"]
    P7["P7 Admin Sales Analytics (7/30 Days)"]
    P8["P8 Sharp WebP + Cloudinary Pipeline"]
    P9["P9 Meta Pixel + CAPI Tracking"]

    Users[("users")]
    Categories[("categories")]
    Products[("products")]
    Orders[("orders")]
    Settings[("sitesettings")]
    ClientStore[("localStorage + httpOnly Cookies")]
    Cloudinary["Cloudinary"]
    SMTP["Nodemailer SMTP"]
    Meta["Meta Graph API"]

    Customer --> P1
    Customer --> P2
    Customer --> P3
    Customer --> P4
    Customer --> P5
    Customer --> P9
    Admin --> P6
    Admin --> P7
    Admin --> P8

    P1 <-->|"Public GET"| Products
    P1 <-->|"Public GET"| Categories
    P1 <-->|"Public GET"| Settings
    P2 <-->|"Auth, hashed OTP, addresses"| Users
    P2 <-->|"httpOnly JWT cookies"| ClientStore
    P2 -->|"OTP & reset emails"| SMTP
    P3 <-->|"Cart & guest wishlist"| ClientStore
    P3 <-->|"Synced wishlist[]"| Users
    P4 -->|"Verify prices/stock & decrement"| Products
    P4 -->|"Read delivery rules"| Settings
    P4 -->|"Auto-create or link user"| Users
    P4 -->|"Save order + paymentProof"| Orders
    P4 -->|"Upload payment screenshot"| P8
    P4 -->|"Confirmation + welcome email"| SMTP
    P5 -->|"Match orderNumber + phone / my orders"| Orders
    P6 <-->|"Manage catalog, orders, users, settings"| Products
    P6 <--> Categories
    P6 <--> Orders
    P6 <--> Users
    P6 <--> Settings
    P7 -->|"Aggregate revenue, top sellers, low stock"| Orders
    P7 --> Products
    P7 --> Users
    P8 <-->|"Optimized WebP upload / destroy"| Cloudinary
    P9 -->|"Browser fbq + server /api/meta-capi"| Meta
```

### Catalog browsing, live search, wishlist, and cart

```mermaid
sequenceDiagram
    actor Customer
    participant UI as Next.js Storefront
    participant API as Express /api/v1
    participant DB as MongoDB
    participant Stores as Cart / Wishlist Context
    participant LS as Browser localStorage

    Customer->>UI: Visit storefront or open Search Overlay (Ctrl+K)
    UI->>API: GET /settings, /categories, /products
    API->>DB: Query SiteSettings, Category, Product
    DB-->>API: JSON documents
    API-->>UI: Paginated catalog & live search results
    Customer->>UI: Open product page, zoom gallery, view Size Chart
    UI->>UI: Fire Meta ViewContent (browser + /api/meta-capi)
    Customer->>UI: Tap Wishlist heart
    UI->>Stores: toggle(productId)
    Stores->>LS: Save mahera_fashion_wishlist_v1
    opt User is authenticated
        Stores->>API: POST /users/me/wishlist/toggle
        API->>DB: Update users.wishlist[]
    end
    Customer->>UI: Select size/color & click Add to Cart
    UI->>Stores: addItem(item, openDrawer: true)
    Stores->>LS: Save mahera_fashion_cart_v1
    UI-->>Customer: Open Slide-Out Cart Drawer with free-shipping progress
```

### Authentication, email OTP, and role separation

```mermaid
sequenceDiagram
    actor Person as Customer or Administrator
    participant UI as /register, /login, or /admin/login
    participant API as Express /api/v1/auth
    participant DB as MongoDB users
    participant SMTP as Nodemailer SMTP
    participant Guard as auth.middleware.js

    alt Customer Registration (2-Step Email OTP)
        Person->>UI: Submit name, email, phone, password
        UI->>API: POST /auth/register
        API->>DB: Create unverified user + hashed 6-digit OTP (5 min TTL)
        API->>SMTP: Send OTP verification email
        Person->>UI: Enter 6-digit OTP on /verify-otp
        UI->>API: POST /auth/verify-otp
        API->>DB: Verify OTP hash & mark isVerified = true
        API-->>UI: Set httpOnly accessToken & refreshToken cookies
    else Customer Sign In
        Person->>UI: Submit credentials on /login
        UI->>API: POST /auth/login
        API->>DB: Verify bcrypt password & not blocked
        API-->>UI: Set httpOnly JWT cookies + user profile
    else Administrator Sign In (Formally Separated)
        Person->>UI: Submit credentials on /admin/login
        UI->>API: POST /auth/admin/login
        API->>DB: Verify password AND require role === "admin"
        API-->>UI: Set httpOnly JWT cookies + admin profile
    end

    Person->>UI: Access protected route (/account or /admin)
    UI->>Guard: Request with credentials: "include"
    Guard->>DB: Verify accessToken (or silently rotate via refreshToken)
    alt Valid session & role authorized
        Guard-->>UI: Allow request
    else Expired / unauthorized / blocked
        Guard-->>UI: 401 or 403 -> Redirect to /login or /admin/login
    end
```

### Checkout, payments, auto-account, and inventory

```mermaid
sequenceDiagram
    actor Customer
    participant Checkout as Next.js /checkout
    participant Upload as POST /upload/payment-proof
    participant Wallet as External bKash / Nagad App
    participant Orders as POST /orders (optionalAuth)
    participant DB as MongoDB
    participant SMTP as Nodemailer SMTP
    participant Meta as Meta Pixel + /api/meta-capi

    Checkout->>Orders: Read shipping fees & MFS numbers (GET /settings)
    Customer->>Checkout: Fill shipping details & select COD, bKash, or Nagad
    opt bKash or Nagad selected
        Customer->>Wallet: Send money manually to store number
        opt Customer uploads payment screenshot
            Checkout->>Checkout: Pre-optimize image on canvas
            Checkout->>Upload: Upload screenshot (rate-limited)
            Upload-->>Checkout: Cloudinary { url, publicId }
        end
        Customer->>Checkout: Enter sender number / Transaction ID
    end
    Checkout->>Orders: POST /api/v1/orders
    Orders->>DB: Re-fetch each Product, verify active & stock, compute subtotal server-side
    Orders->>DB: Read SiteSettings & compute Dhaka/outside/free shippingFee
    alt Guest checkout with new email
        Orders->>DB: Auto-create verified User + save default address
        Orders-->>Checkout: Set httpOnly JWT cookies (signed in immediately)
    end
    Orders->>DB: Create Order (MF-...) with paymentStatus = pending
    Orders->>DB: Decrement Product.stock & increment Product.sold
    Orders->>SMTP: Send HTML order receipt (+ welcome credentials if auto-created)
    Orders-->>Checkout: HTTP 201 + Order + accountStatus
    Checkout->>Meta: Fire deduplicated Purchase event (shared event_id)
    Checkout-->>Customer: Clear cart & show Order Confirmation + Track link
```

**Payment lifecycle:** Manual bKash and Nagad orders start with `paymentStatus: "pending"`. Administrators inspect the Transaction ID and full-size screenshot inside `/admin/orders` and click **Approve Payment & Confirm** (marking `paymentStatus: "paid"` and `orderStatus: "confirmed"`) or **Reject Payment** (`paymentStatus: "failed"`).

### Order tracking and customer account history

```mermaid
flowchart LR
    Guest["Any Customer<br/>(Order # + Phone)"]
    LoggedIn["Authenticated Customer"]
    Admin["Authenticated Admin"]

    Track["POST /api/v1/orders/track<br/>(matches orderNumber + last 10 phone digits)"]
    MyOrders["GET /api/v1/orders/my<br/>(protect)"]
    AdminList["GET /api/v1/orders & /:id<br/>(protect + requireAdmin)"]
    AdminPatch["PATCH /api/v1/orders/:id<br/>(orderStatus, paymentStatus, courier)"]
    Orders[("MongoDB orders")]

    Guest --> Track --> Orders
    LoggedIn --> MyOrders --> Orders
    Admin --> AdminList --> Orders
    Admin --> AdminPatch --> Orders
```

### Admin management, courier dispatch, analytics, and image pipeline

```mermaid
flowchart TB
    Admin["Administrator (/admin)"]
    Guard["protect + requireAdmin"]

    Products["Products & Size Charts<br/>/api/v1/products"]
    Categories["Categories<br/>/api/v1/categories"]
    Orders["Orders, MFS Approval & Couriers<br/>/api/v1/orders"]
    Invoice["Printable A4 Invoice &<br/>4x6 Thermal Courier Label<br/>+ Bulk Courier CSV"]
    Users["Users & Role Control<br/>/api/v1/users"]
    Settings["7-Tab Site Settings<br/>/api/v1/settings"]
    Stats["Dashboard Analytics<br/>GET /api/v1/admin/stats?days=7|30"]
    Upload["Image Pipeline<br/>POST /api/v1/upload/single|multiple"]

    Sharp["Sharp WebP Optimizer<br/>(product 1200px / banner 1600px /<br/>category 800px / avatar 500px)"]
    Cloudinary["Cloudinary CDN"]
    DB[("MongoDB")]

    Admin --> Guard
    Admin --> Invoice
    Guard --> Products
    Guard --> Categories
    Guard --> Orders
    Guard --> Users
    Guard --> Settings
    Guard --> Stats
    Guard --> Upload

    Products <--> DB
    Categories <--> DB
    Orders <--> DB
    Orders --> Invoice
    Users <--> DB
    Settings <--> DB
    Stats -->|"Daily revenue buckets, top selling,<br/>low stock, counts"| DB
    Upload --> Sharp --> Cloudinary
    Cloudinary -->|"Returned URL + publicId saved with entity"| Products
    Cloudinary --> Categories
    Cloudinary --> Settings
```

### Serverless startup, MongoDB connection caching, and seeding

```mermaid
flowchart TD
    Req["Incoming Request (Vercel Serverless or Node Server)"]
    App["Express app.js (/api/v1 middleware)"]
    Cache{"globalThis.__mongooseCache<br/>already connected?"}
    Reuse["Reuse existing Mongoose connection"]
    Connect["mongoose.connect(MONGODB_URI)<br/>maxPoolSize: 10, serverSelectionTimeoutMS: 10000"]
    Routes["Dispatch to /api/v1/* Route Handler"]

    SeedCmd["Manual CLI: npm run seed"]
    SeedScript["backend/src/seed/seed.js<br/>Seeds Admin, SiteSettings, Categories & Demo Products"]

    Req --> App --> Cache
    Cache -->|"Yes"| Reuse --> Routes
    Cache -->|"No (Cold Start)"| Connect --> Routes
    SeedCmd --> SeedScript
```

> Unlike apps that seed demo data automatically on every boot, Mahera Fashion keeps seeding strictly opt-in via `npm run seed` (`backend/src/seed/seed.js`) so production databases stay clean after removing demo records.

---

## API reference

All backend endpoints are mounted under `/api/v1` (e.g., `http://localhost:5000/api/v1`). Protected endpoints read `accessToken` / `refreshToken` from `httpOnly` cookies (or `Authorization: Bearer <token>`).

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| `GET` | `/health` | Public | API health check. |
| `POST` | `/auth/register` | Public | Register customer and email 6-digit verification OTP. |
| `POST` | `/auth/verify-otp` | Public | Verify registration OTP and issue `httpOnly` JWT cookies. |
| `POST` | `/auth/resend-otp` | Public | Resend 6-digit OTP (`verify` or `reset`). |
| `POST` | `/auth/login` | Public | Customer sign in (issues `httpOnly` JWT cookies). |
| `POST` | `/auth/admin/login` | Public | Dedicated administrator sign in (rejects non-admin accounts). |
| `POST` | `/auth/logout` | Public | Clear `accessToken` and `refreshToken` cookies. |
| `GET` | `/auth/me` | `protect` | Get current authenticated user profile. |
| `POST` | `/auth/forgot-password` | Public | Email 6-digit password reset OTP. |
| `POST` | `/auth/reset-password` | Public | Verify reset OTP and set new password. |
| `GET` | `/categories` | Public | List active categories (supports `?all=true` with product counts). |
| `POST` | `/categories` | Admin | Create category. |
| `PUT` | `/categories/:id` | Admin | Update category and/or replace Cloudinary image. |
| `DELETE` | `/categories/:id` | Admin | Delete category and clean up Cloudinary image. |
| `GET` | `/products` | Public | List/search/filter/sort paginated products (`category`, `search`, `featured`, `sort`, `ids`, `page`, `limit`). |
| `GET` | `/products/id/:id` | Public | Get single product by MongoDB `_id`. |
| `GET` | `/products/:slug` | Public | Get single product by URL slug. |
| `POST` | `/products` | Admin | Create product (with multiple images & optional `sizeChart`). |
| `PUT` | `/products/:id` | Admin | Update product fields, stock, flags, images, or `sizeChart`. |
| `DELETE` | `/products/:id` | Admin | Delete product and remove all its images from Cloudinary. |
| `POST` | `/orders` | `optionalAuth` | Place order with server-side price/stock validation, auto-account creation, and email receipt. |
| `POST` | `/orders/track` | Public | Track order by exact `orderNumber` + matching `phone`. |
| `GET` | `/orders/my` | `protect` | Get authenticated customer's order history. |
| `GET` | `/orders` | Admin | List/search/filter all store orders. |
| `GET` | `/orders/:id` | Admin | Fetch single order for A4 invoice / 4x6 parcel label. |
| `PATCH` | `/orders/:id` | Admin | Update `orderStatus`, `paymentStatus`, `courier` dispatch info, or `note`. |
| `DELETE` | `/orders/:id` | Admin | Delete an order. |
| `PATCH` | `/users/me/profile` | `protect` | Update customer name and phone. |
| `POST` | `/users/me/addresses` | `protect` | Add saved shipping address. |
| `DELETE` | `/users/me/addresses/:addressId` | `protect` | Remove saved address. |
| `PATCH` | `/users/me/addresses/:addressId/default` | `protect` | Set default shipping address. |
| `GET` | `/users/me/wishlist` | `protect` | Fetch populated wishlisted products. |
| `POST` | `/users/me/wishlist/toggle` | `protect` | Add/remove a product ID in user wishlist. |
| `POST` | `/users/me/wishlist/sync` | `protect` | Merge guest `localStorage` wishlist IDs into MongoDB on login. |
| `GET` | `/users` | Admin | List/search all registered users. |
| `PATCH` | `/users/:id` | Admin | Update user role (`user` / `admin`) or block/unblock account. |
| `GET` | `/settings` | Public | Fetch global `SiteSettings` (branding, hero, promo, shipping, payment, contact, about). |
| `PUT` | `/settings` | Admin | Update any section of `SiteSettings`. |
| `GET` | `/admin/stats` | Admin | Dashboard KPIs, 7/30-day sales chart buckets, top-selling products, recent orders, low stock. |
| `POST` | `/upload/payment-proof` | Public (rate-limited) | Optimize and upload customer bKash/Nagad screenshot to Cloudinary. |
| `POST` | `/upload/single` | Admin | Optimize (Sharp WebP) and upload single image to Cloudinary. |
| `POST` | `/upload/multiple` | Admin | Optimize and upload up to 10 product images to Cloudinary. |
| `DELETE` | `/upload` | Admin | Delete an uploaded image from Cloudinary by `publicId`. |
| `POST` | `/contact` | Public (rate-limited) | Send customer contact form message to store email via Nodemailer. |
| `POST` | `/api/meta-capi` *(Next.js)* | Frontend Route | Server-side Meta Conversions API proxy with SHA-256 PII hashing & `event_id` deduplication. |

---

## Project structure

```text
MaheraFashion-SpideyTech/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── cloudinary.js            # Cloudinary SDK setup
│   │   │   ├── db.js                    # Serverless-safe cached MongoDB connector
│   │   │   ├── env.js                   # Typed environment loader
│   │   │   └── mailer.js                # Nodemailer SMTP transporter
│   │   ├── controllers/                 # admin, auth, category, order, product, settings, upload, user
│   │   ├── middlewares/
│   │   │   ├── auth.middleware.js       # protect, optionalAuth, requireAdmin + cookie rotation
│   │   │   ├── error.middleware.js      # Global Express 5 error & 404 handler
│   │   │   └── upload.middleware.js     # Multer memory storage (15 MB image filter)
│   │   ├── models/                      # User, Category, Product, Order, SiteSettings, image.schema
│   │   ├── routes/                      # Modular /api/v1 route definitions
│   │   ├── seed/
│   │   │   └── seed.js                  # Optional CLI seeder (npm run seed)
│   │   ├── services/
│   │   │   ├── cloudinary.service.js    # Sharp -> Cloudinary upload & destroy
│   │   │   ├── email.service.js         # OTP & order confirmation mailers
│   │   │   └── imageOptimizer.service.js# Sharp WebP resize/compression presets
│   │   ├── templates/                   # Responsive HTML email templates (OTP & Order)
│   │   ├── utils/                       # ApiError, asyncHandler, jwt, otp, slugify
│   │   ├── app.js                       # Express 5 app (CORS, Helmet, DB middleware)
│   │   └── server.js                    # Local Node HTTP server entrypoint
│   ├── .env.example
│   ├── vercel.json                      # Vercel serverless backend deployment config
│   └── package.json
├── frontend/
│   ├── public/
│   │   ├── brandlogo.jpg                # Official Mahera Fashion brand emblem
│   │   └── icons/                       # PWA icons (192x192, 512x512)
│   ├── src/
│   │   ├── app/
│   │   │   ├── (auth)/                  # login, register, verify-otp, forgot-password
│   │   │   ├── (shop)/                  # Home, products, [slug], cart, checkout, account,
│   │   │   │                            # wishlist, track-order, about, contact, shipping,
│   │   │   │                            # returns, faq, privacy, terms
│   │   │   ├── admin/                   # login, dashboard, products, categories, orders,
│   │   │   │                            # orders/[id]/invoice, users, settings
│   │   │   ├── api/meta-capi/route.ts   # Vercel-ready Meta Conversions API endpoint
│   │   │   ├── manifest.ts              # PWA Web App Manifest
│   │   │   ├── robots.ts                # Search engine crawl rules
│   │   │   └── sitemap.ts               # Dynamic XML sitemap (static + categories + products)
│   │   ├── components/
│   │   │   ├── admin/                   # AdminShell, ImageUploader, SalesChart, SizeChartEditor
│   │   │   ├── analytics/               # MetaPixel (SPA PageView + StrictMode guard)
│   │   │   ├── home/                    # Hero, CategoryGrid, ProductGrid, PromoBanner, Features
│   │   │   ├── layout/                  # AnnouncementBar, Header, Footer, MobileBottomNav, WhatsAppButton
│   │   │   ├── shared/                  # ProductCard, SectionHeading, WishlistButton, ErrorNotice
│   │   │   ├── shop/                    # ProductGallery, ProductDetailClient, ProductFilters,
│   │   │   │                            # SearchOverlay, CartDrawer, ContactForm, FaqAccordion
│   │   │   └── ui/                      # Crisp custom SVG icon library (zero emojis)
│   │   ├── lib/                         # api.ts, courier.ts, env.ts, format.ts, imageClient.ts, metaPixel.ts
│   │   ├── services/                    # admin, auth, category, product, settings API clients
│   │   ├── store/                       # AuthProvider, CartProvider, WishlistProvider
│   │   └── types/                       # Shared TypeScript interfaces
│   ├── .env.example
│   ├── next.config.ts
│   └── package.json
├── .gitignore
├── LICENSE
└── README.md
```

---

## Local development

### Requirements

- **Node.js 20+** and **npm**
- **MongoDB** database connection string (MongoDB Atlas or local MongoDB)
- **Cloudinary** account (for image optimization & hosting)
- **SMTP credentials** (e.g., Gmail App Password) for OTP and order confirmation emails
- *(Optional)* **Meta Pixel ID** and **Conversions API Access Token** for ad attribution

### 1. Clone the repository

```bash
git clone https://github.com/masumtanjim7/MaheraFashion-SpideyTech.git
cd MaheraFashion-SpideyTech
```

### 2. Backend environment and server

```bash
cd backend
cp .env.example .env
npm ci
npm run dev
```

Configure `backend/.env`:

```dotenv
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:3000

MONGODB_URI=mongodb+srv://YOUR_USER:YOUR_PASSWORD@YOUR_CLUSTER.mongodb.net/mahera-fashion

JWT_ACCESS_SECRET=REPLACE_WITH_LONG_RANDOM_ACCESS_SECRET
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_SECRET=REPLACE_WITH_LONG_RANDOM_REFRESH_SECRET
JWT_REFRESH_EXPIRES_IN=7d

CLOUDINARY_CLOUD_NAME=YOUR_CLOUD_NAME
CLOUDINARY_API_KEY=YOUR_API_KEY
CLOUDINARY_API_SECRET=YOUR_API_SECRET
CLOUDINARY_FOLDER=mahera-fashion

SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=your-email@gmail.com
SMTP_PASS=YOUR_GMAIL_APP_PASSWORD
MAIL_FROM_NAME=Mahera Fashion
MAIL_FROM_EMAIL=your-email@gmail.com

OTP_EXPIRES_MINUTES=5
OTP_LENGTH=6
```

The backend runs at `http://localhost:5000` with health check `GET http://localhost:5000/api/v1/health`.

### 3. Frontend environment and server

In a **separate terminal** from the repository root:

```bash
cd frontend
cp .env.example .env.local
npm ci
npm run dev
```

Configure `frontend/.env.local`:

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
NEXT_PUBLIC_SITE_NAME=Mahera Fashion
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=YOUR_CLOUD_NAME

# Optional Meta Pixel + Conversions API
NEXT_PUBLIC_META_PIXEL_ID=
META_CAPI_ACCESS_TOKEN=
META_TEST_EVENT_CODE=
META_GRAPH_API_VERSION=v26.0
META_DOMAIN_VERIFICATION=

# Optional Google Search Console verification
GOOGLE_SITE_VERIFICATION=
```

Open **http://localhost:3000** for the customer storefront, **http://localhost:3000/login** for customer sign-in, or **http://localhost:3000/admin/login** for the administrator portal.

> **Windows PowerShell note:** Use `Copy-Item .env.example .env` in `backend/` and `Copy-Item .env.example .env.local` in `frontend/`.

### Client-side browser storage

| Storage Key / Cookie | Scope | Purpose |
| --- | --- | --- |
| `accessToken` *(httpOnly cookie)* | Server-set cookie | Short-lived JWT for API authentication. |
| `refreshToken` *(httpOnly cookie)* | Server-set cookie | 7-day JWT used for silent session rotation in `auth.middleware.js`. |
| `mahera_fashion_cart_v1` | `localStorage` | Customer shopping cart items, variants, and quantities. |
| `mahera_fashion_wishlist_v1` | `localStorage` | Guest wishlist product IDs (merged with MongoDB upon login). |
| `mahera_recent_searches_v1` | `localStorage` | Last 5 search terms displayed in the Live Search Overlay. |

---

## Implementation notes and production checklist

1. **Restrict CORS allowlist for strict production hardening:** `backend/src/app.js` currently uses `cors({ origin: true, credentials: true })` to support multi-domain Vercel previews cleanly. For stricter production security, replace `origin: true` with an explicit allowlist of your production frontend domains (e.g. `https://maherafashion.com`, `https://www.maherafashion.com`).
2. **Add atomic transactions for stock updates & cancellations:** Checkout validates product stock before creating an order and decrements `stock` via `$inc`. Under high concurrent checkout volume, wrap stock checks and decrements in a conditional atomic query (`stock: { $gte: qty }`) or MongoDB transaction, and optionally restore stock when an order is moved to `cancelled`.
3. **Add rate limiting on auth & tracking routes:** `POST /upload/payment-proof` and `POST /contact` are already rate-limited with `express-rate-limit`. Extend rate limiting to `/auth/login`, `/auth/admin/login`, `/auth/forgot-password`, and `/orders/track` to mitigate brute-force attempts.
4. **Minimize public order-tracking fields:** `POST /api/v1/orders/track` requires both an exact `orderNumber` and matching last 10 phone digits before returning the order. For extra privacy, consider redacting full street address lines in the public tracking response.
5. **Manual mobile wallet verification:** bKash and Nagad transfers happen outside the app; submitted Transaction IDs and screenshots must always be verified in `/admin/orders` before marking `paymentStatus` as `paid`.
6. **Protect secrets and brand assets:** Never commit `.env` or `.env.local` files; manage all secrets via Vercel Environment Variables and verify redistribution rights for any brand logos or product photography.

---

## Development and management

**Developed & Managed by Md. Masum Billah**  
**Lead Engineer — SpideyTech**

The engineering credit above identifies software architecture, development, and technical management of the platform.

---

## License

The source code in this repository is licensed under the **[MIT License](LICENSE)**.

> **Brand & Media Notice:** The MIT License applies strictly to the software source code. The **Mahera Fashion** brand name, logo (`frontend/public/brandlogo.jpg`), trademarks, and store product photography remain the property of their respective owners and are not covered by the MIT License for commercial reuse or redistribution.
