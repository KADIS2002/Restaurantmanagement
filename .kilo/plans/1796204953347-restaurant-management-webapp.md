# Restaurant Management Web App - Implementation Plan

## Overview
Build a Next.js web app with user (ordering) and admin (management) sides, backed by Google Apps Script API with Socket.io for real-time updates.

## Tech Stack
- **Framework**: Next.js 14+ (App Router)
- **Styling**: Tailwind CSS
- **State**: Zustand (client) + TanStack Query (server)
- **Real-time**: Socket.io
- **Auth**: Simple admin password (env var), no user auth
- **Deployment**: Vercel/Netlify

## Project Structure
```
restaurant-management/
├── src/
│   ├── app/
│   │   ├── (user)/           # User-side routes
│   │   │   ├── page.tsx      # Menu + cart
│   │   │   ├── orders/       # Order history
│   │   │   └── layout.tsx
│   │   ├── (admin)/          # Admin-side routes (protected)
│   │   │   ├── page.tsx      # Dashboard
│   │   │   ├── items/        # CRUD items
│   │   │   ├── orders/       # Order management
│   │   │   ├── settings/     # Admin settings
│   │   │   └── layout.tsx
│   │   ├── api/
│   │   │   ├── socket/       # Socket.io server
│   │   │   └── auth/         # Admin login
│   │   ├── globals.css
│   │   └── layout.tsx
│   ├── components/
│   │   ├── ui/               # Reusable UI components
│   │   ├── user/             # User-side components
│   │   └── admin/            # Admin-side components
│   ├── lib/
│   │   ├── api.ts            # Apps Script API client
│   │   ├── socket.ts         # Socket.io client
│   │   ├── store.ts          # Zustand stores
│   │   └── utils.ts
│   ├── hooks/                # Custom React hooks
│   └── types/                # TypeScript types
├── .env.local
├── tailwind.config.ts
└── next.config.js
```

## API Integration (Apps Script)

### Base URL
```
https://script.google.com/macros/s/AKfycbzjq1ak1WGq9SQNpAod7tn8M4DSHTu28l7M6kghIq6RKi4oYtv-GJHQGp3qrANLeNCV/exec
```

### Endpoints
| Action | Method | Params |
|--------|--------|--------|
| List items | GET | `?action=items` |
| List orders | GET | `?action=orders` |
| Create order | POST | `{action: "order", itemId, qty}` |
| Update order status | POST | `{action: "updateOrder", orderId, orderStatus, paymentStatus}` |
| Add item | POST | `{action: "addItem", name, price, stock, image}` |

### API Client (`lib/api.ts`)
- Wrapper functions for each endpoint
- Error handling + TypeScript types
- Reusable for both user/admin

## Real-time with Socket.io

### Server (`app/api/socket/route.ts`)
- Next.js custom server or API route with Socket.io
- Events: `order:created`, `order:updated`, `item:updated`
- Admin joins `admin` room, users join `user:{orderId}` room

### Client (`lib/socket.ts`)
- Connect on app load
- Listen for real-time updates
- Update Zustand stores + trigger re-renders

## State Management (Zustand)

### Stores
1. **cartStore** - User cart items, add/remove/clear
2. **userOrdersStore** - User's order history
3. **adminItemsStore** - All items (admin)
4. **adminOrdersStore** - All orders with real-time updates
5. **authStore** - Admin auth state

## Authentication

### Admin Login (`app/api/auth/route.ts`)
- POST `/api/auth` with password
- Compare with `process.env.ADMIN_PASSWORD`
- Return HttpOnly cookie with JWT or session token
- Middleware protects `/admin/*` routes

### Middleware (`middleware.ts`)
- Check auth cookie on admin routes
- Redirect to `/login` if invalid

## UI Components

### User Side
- **MenuGrid** - Display items with image, name, price, stock
- **CartDrawer** - Slide-out cart with quantity controls
- **OrderForm** - Customer info (name, phone, table)
- **OrderHistory** - List past orders with status badges
- **OrderStatus** - Real-time status tracker

### Admin Side
- **ItemTable** - Sortable, searchable items table
- **ItemForm** - Add/edit modal with image upload
- **OrderTable** - Orders with status dropdowns
- **StatusBadges** - Order status (pending/preparing/ready/delivered), payment status
- **SettingsForm** - Change admin password

## Routes

### User Routes
| Route | Description |
|-------|-------------|
| `/` | Menu + cart (default) |
| `/orders` | Order history |
| `/order/:id` | Order detail + live status |

### Admin Routes
| Route | Description |
|-------|-------------|
| `/admin/login` | Password login |
| `/admin` | Dashboard (stats + recent orders) |
| `/admin/items` | Manage menu items |
| `/admin/orders` | Manage orders |
| `/admin/settings` | Change password |

## Environment Variables
```env
# .env.local
NEXT_PUBLIC_APPS_SCRIPT_URL=https://script.google.com/macros/s/AKfycbzjq1ak1WGq9SQNpAod7tn8M4DSHTu28l7M6kghIq6RKi4oYtv-GJHQGp3qrANLeNCV/exec
ADMIN_PASSWORD=your-secure-password
NEXT_PUBLIC_SOCKET_URL=http://localhost:3000
```

## Implementation Tasks

### Phase 1: Setup & Core
- [ ] Initialize Next.js + Tailwind + TypeScript
- [ ] Configure ESLint, Prettier
- [ ] Set up project structure
- [ ] Create API client for Apps Script
- [ ] Create TypeScript types from API responses

### Phase 2: User Side
- [ ] Build menu page with cart
- [ ] Implement order placement flow
- [ ] Create order history page
- [ ] Add order detail with status tracking

### Phase 3: Admin Side
- [ ] Build login page + auth middleware
- [ ] Create dashboard with stats
- [ ] Build items CRUD (table + modal form)
- [ ] Build orders management (table + status updates)
- [ ] Add settings page

### Phase 4: Real-time
- [ ] Set up Socket.io server
- [ ] Connect client + listen for events
- [ ] Integrate with Zustand stores
- [ ] Test real-time order/item updates

### Phase 5: Polish & Deploy
- [ ] Responsive design + mobile UX
- [ ] Error boundaries + loading states
- [ ] Accessibility improvements
- [ ] Deploy to Vercel/Netlify
- [ ] Configure env vars in production

## Data Flow Examples

### User Places Order
1. User adds items → `cartStore`
2. User submits order → `api.createOrder()`
3. Apps Script returns order ID
4. Socket emits `order:created` → admin dashboard updates
5. User redirected to `/order/:id` → polls/status via Socket

### Admin Updates Order Status
1. Admin changes dropdown → `api.updateOrderStatus()`
2. Apps Script updates sheet
3. Socket emits `order:updated` → all clients update
4. User sees status change in real-time

## Edge Cases & Error Handling
- Network failures → retry with exponential backoff
- Apps Script quota limits → cache responses (TanStack Query)
- Concurrent edits → optimistic updates + rollback
- Invalid admin password → rate limit login attempts
- Empty cart → disable checkout
- Out of stock items → disable add to cart

## Validation Plan
- [ ] Unit tests for API client + stores
- [ ] Integration tests for order flow
- [ ] E2E tests for admin CRUD (Playwright)
- [ ] Manual testing on mobile + desktop
- [ ] Load test Socket.io connections

## Out of Scope
- User authentication/accounts
- Payment gateway integration
- Multi-language support
- Kitchen display system
- Inventory alerts/auto-reorder
- Email/SMS notifications

## Open Questions
1. Should order history persist across devices? (Currently: localStorage + Apps Script)
2. Image upload for items - use Apps Script or external service?
3. Table/location selection for dine-in orders?
4. Receipt printing for kitchen?