# Mahera Fashion — E-commerce

```
Mahera Fashion/
├── assets/                     # brand assets (logo etc.)
├── backend/                    # Node.js + Express + MongoDB (JavaScript, ES Modules)
│   ├── .env                    # 🔑 keys ekhane boshao
│   ├── .env.example
│   └── src/
│       ├── config/             # env, db, cloudinary, mailer
│       ├── controllers/        # route handler logic
│       ├── models/             # mongoose schemas
│       ├── routes/             # express routers (index.js -> /api/v1)
│       ├── middlewares/        # error, upload (multer), auth etc.
│       ├── services/           # cloudinary.service, email.service
│       ├── utils/              # ApiError, asyncHandler, otp
│       ├── validators/         # request validation
│       ├── templates/          # email HTML templates
│       ├── app.js              # express app setup
│       └── server.js           # entry point
└── frontend/                   # Next.js (App Router) + TypeScript + Tailwind
    ├── .env.local              # 🔑 frontend env
    ├── .env.example
    ├── public/
    └── src/
        ├── app/
        │   ├── (auth)/         # login, register, verify-otp
        │   ├── (shop)/         # products, cart, checkout
        │   └── admin/          # admin dashboard
        ├── components/         # ui, layout, shared
        ├── hooks/
        ├── lib/                # env.ts, api.ts (fetch wrapper)
        ├── services/           # API call functions
        ├── store/              # global state
        ├── constants/
        └── types/
```

## Run

```bash
# backend
cd backend
npm run dev        # http://localhost:5000  (health: /api/v1/health)

# frontend
cd frontend
npm run dev        # http://localhost:3000
```
