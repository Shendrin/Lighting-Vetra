# AURALUX — API Endpoint List

REST conventions, Supabase-friendly. All admin endpoints sit under `/admin/v1/`.
Public/storefront endpoints sit under `/api/v1/`. Auth header: `Authorization: Bearer <jwt>`.

## Conventions
- Pagination: `?page=1&limit=25` → `{ data, total, page, limit }`
- Sorting: `?sort=field:asc` or `:desc`. Multi-sort comma-separated.
- Filtering: `?key=value` for simple eq, `?key.gt=10` for ops (`gt|lt|gte|lte|in|like`).
- Search: `?q=term` (full-text where configured).
- Soft-deletes: `?include_deleted=1` (admin only).
- Errors: `{ error: { code, message, fields? } }` with appropriate 4xx/5xx.

---

## Storefront (public)
| Method | Path | Purpose |
| --- | --- | --- |
| GET  | `/api/v1/products`              | List active products (filters: category, collection, q, sort, price range) |
| GET  | `/api/v1/products/:slug`        | Single product with variants, images, related |
| GET  | `/api/v1/categories`            | All visible categories |
| GET  | `/api/v1/collections`           | All visible collections |
| GET  | `/api/v1/collections/:slug`     | Collection + product list |
| GET  | `/api/v1/cms/:slug`             | Published CMS page by slug (e.g. `/`, `/about`) |
| GET  | `/api/v1/menus/:location`       | header / footer / mobile |
| GET  | `/api/v1/settings/public`       | Whitelisted public-safe settings (name, currency, free-ship threshold, social) |
| POST | `/api/v1/auth/login`            | Customer login (Supabase Auth wrapper) |
| POST | `/api/v1/auth/register`         | Customer register |
| POST | `/api/v1/auth/forgot`           | Password reset email |
| GET  | `/api/v1/me`                    | Current customer + addresses |
| PATCH| `/api/v1/me`                    | Update profile |
| GET  | `/api/v1/me/orders`             | My orders |
| GET  | `/api/v1/me/orders/:id`         | Single order detail |
| POST | `/api/v1/cart`                  | Create/sync cart (persist abandoned cart on logged-out users via cookie id) |
| POST | `/api/v1/coupons/validate`      | Try a coupon code against current cart |
| POST | `/api/v1/checkout`              | Create order (idempotency key required) |
| POST | `/api/v1/checkout/:id/pay`      | Capture payment via gateway (Stripe/Tranzila/etc.) |

---

## Admin

### Dashboard
| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/admin/v1/dashboard/kpis?range=30d` | Revenue, AOV, pending count, conversion |
| GET | `/admin/v1/dashboard/sales?bucket=week&range=12w` | Sales chart data |
| GET | `/admin/v1/dashboard/bestsellers?limit=5` | Top products by qty |
| GET | `/admin/v1/dashboard/lowstock?threshold=6` | Low-stock SKUs |
| GET | `/admin/v1/dashboard/activity?limit=10` | Recent activity log |

### Products
| Method | Path | Purpose |
| --- | --- | --- |
| GET    | `/admin/v1/products`                    | List with filters: q, status, category_id, collection_id, stock, price range |
| POST   | `/admin/v1/products`                    | Create |
| GET    | `/admin/v1/products/:id`                | Read |
| PATCH  | `/admin/v1/products/:id`                | Update (partial) |
| DELETE | `/admin/v1/products/:id`                | Soft-delete |
| POST   | `/admin/v1/products/:id/duplicate`      | Clone as draft |
| POST   | `/admin/v1/products/bulk`               | Bulk ops: `{ ids, action: 'publish'\|'unpublish'\|'archive'\|'delete'\|'duplicate' }` |
| POST   | `/admin/v1/products/:id/variants`       | Replace variant matrix `{ options: [...], variants: [...] }` |
| PATCH  | `/admin/v1/products/:id/variants/:vid`  | Update single variant |
| DELETE | `/admin/v1/products/:id/variants/:vid`  | Remove variant |
| POST   | `/admin/v1/products/:id/images`         | Attach media as image `{ media_id, featured }` |
| PATCH  | `/admin/v1/products/:id/images/reorder` | Reorder `{ ids: [...] }` |
| DELETE | `/admin/v1/products/:id/images/:img`    | Detach image |
| GET    | `/admin/v1/products/export.csv`         | CSV export |
| POST   | `/admin/v1/products/import`             | CSV import (multipart) |

### Categories / Collections
| Method | Path | Purpose |
| --- | --- | --- |
| GET/POST | `/admin/v1/categories`               | List / create |
| PATCH/DELETE | `/admin/v1/categories/:id`       | Update / delete |
| POST | `/admin/v1/categories/reorder`           | `{ ids: [...] }` |
| GET/POST | `/admin/v1/collections`              | List / create |
| PATCH/DELETE | `/admin/v1/collections/:id`      | Update / delete |
| POST | `/admin/v1/collections/:id/products`     | Set product ordering inside collection `{ ids: [...] }` |

### Orders
| Method | Path | Purpose |
| --- | --- | --- |
| GET   | `/admin/v1/orders`                     | List w/ filters (q, status, payment_status, date range) |
| POST  | `/admin/v1/orders`                     | Create manual order |
| GET   | `/admin/v1/orders/:id`                 | Detail |
| PATCH | `/admin/v1/orders/:id`                 | Update notes / addresses |
| POST  | `/admin/v1/orders/:id/status`          | `{ status }` — also writes `order_events` |
| POST  | `/admin/v1/orders/:id/tracking`        | `{ tracking_number }` |
| POST  | `/admin/v1/orders/:id/email`           | Trigger a template send: `{ template_key }` |
| POST  | `/admin/v1/orders/:id/refund`          | `{ amount, reason }` — calls payment gateway |
| GET   | `/admin/v1/orders/:id/invoice.pdf`     | PDF receipt |
| GET   | `/admin/v1/orders/export.csv`          | CSV export |

### Customers
| Method | Path | Purpose |
| --- | --- | --- |
| GET   | `/admin/v1/customers`                  | List w/ q, tag filter |
| POST  | `/admin/v1/customers`                  | Create |
| GET   | `/admin/v1/customers/:id`              | Profile + stats |
| PATCH | `/admin/v1/customers/:id`              | Update |
| DELETE| `/admin/v1/customers/:id`              | Soft-delete |
| POST  | `/admin/v1/customers/:id/tags`         | Add tags `{ tags: [...] }` |
| GET   | `/admin/v1/customers/:id/orders`       | Customer's orders |
| POST  | `/admin/v1/customers/:id/email`        | Send manual email |

### Coupons
| Method | Path | Purpose |
| --- | --- | --- |
| GET/POST | `/admin/v1/coupons`                  | List / create |
| GET   | `/admin/v1/coupons/:id`                | Read |
| PATCH | `/admin/v1/coupons/:id`                | Update |
| DELETE| `/admin/v1/coupons/:id`                | Delete |
| GET   | `/admin/v1/coupons/:id/usage`          | Usage history rows |

### Abandoned Carts
| Method | Path | Purpose |
| --- | --- | --- |
| GET   | `/admin/v1/abandoned`                  | List w/ status filter |
| POST  | `/admin/v1/abandoned/:id/recover`      | Trigger recovery email |
| POST  | `/admin/v1/abandoned/:id/mark`         | `{ status }` |
| POST  | `/admin/v1/abandoned/bulk/recover`     | Send to many `{ ids: [...] }` |

### Email Templates
| Method | Path | Purpose |
| --- | --- | --- |
| GET   | `/admin/v1/emails`                     | List templates |
| GET   | `/admin/v1/emails/:id`                 | Read |
| PATCH | `/admin/v1/emails/:id`                 | Update subject/body/active |
| POST  | `/admin/v1/emails/:id/preview`         | Render with sample variables `{ vars }` |
| POST  | `/admin/v1/emails/:id/test`            | Send test to a specified address |

### CMS Pages
| Method | Path | Purpose |
| --- | --- | --- |
| GET   | `/admin/v1/cms`                        | List pages |
| POST  | `/admin/v1/cms`                        | Create page (returns id) |
| GET   | `/admin/v1/cms/:id`                    | Read full doc (incl. blocks) |
| PATCH | `/admin/v1/cms/:id`                    | Update title/seo/etc. |
| POST  | `/admin/v1/cms/:id/blocks`             | Replace block array `{ blocks: [...] }` (server validates schema per type) |
| POST  | `/admin/v1/cms/:id/publish`            | Set status=published |
| POST  | `/admin/v1/cms/:id/unpublish`          | Set status=draft |
| DELETE| `/admin/v1/cms/:id`                    | Soft-delete |
| POST  | `/admin/v1/cms/:id/duplicate`          | Clone as draft |

### Menus
| Method | Path | Purpose |
| --- | --- | --- |
| GET   | `/admin/v1/menus/:location`            | Tree |
| PUT   | `/admin/v1/menus/:location`            | Replace entire tree `{ items: [...] }` |

### Media
| Method | Path | Purpose |
| --- | --- | --- |
| GET   | `/admin/v1/media`                      | List w/ kind, q |
| POST  | `/admin/v1/media`                      | Upload (multipart) → media row + storage URL |
| GET   | `/admin/v1/media/:id`                  | Detail + usages |
| PATCH | `/admin/v1/media/:id`                  | Rename / alt text |
| DELETE| `/admin/v1/media/:id`                  | Delete (404 if still used unless `?force=1`) |

### Reports
| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/admin/v1/reports/sales?bucket=day&range=30d`      | Sales over time |
| GET | `/admin/v1/reports/sales-by-category?range=30d`     | |
| GET | `/admin/v1/reports/bestsellers?range=30d&limit=10`  | |
| GET | `/admin/v1/reports/slow-movers?range=90d`           | |
| GET | `/admin/v1/reports/coupon-usage?range=30d`          | |
| GET | `/admin/v1/reports/inventory-value`                 | Stock × cost |
| GET | `/admin/v1/reports/export/:kind.csv?range=30d`      | CSV download |

### Settings
| Method | Path | Purpose |
| --- | --- | --- |
| GET   | `/admin/v1/settings`                   | Read singleton |
| PATCH | `/admin/v1/settings`                   | Update |

### Team / Roles
| Method | Path | Purpose |
| --- | --- | --- |
| GET   | `/admin/v1/team`                       | List admin users |
| POST  | `/admin/v1/team/invite`                | `{ email, role_id }` — sends invite |
| PATCH | `/admin/v1/team/:id`                   | Update role / active |
| DELETE| `/admin/v1/team/:id`                   | Remove member |
| GET   | `/admin/v1/roles`                      | List roles + permission matrix |
| PATCH | `/admin/v1/roles/:id`                  | Update permissions |

### Notifications
| Method | Path | Purpose |
| --- | --- | --- |
| GET  | `/admin/v1/notifications`              | List for current admin user |
| POST | `/admin/v1/notifications/read-all`     | Mark all read |
| POST | `/admin/v1/notifications/:id/read`     | Mark one |

---

## Realtime (Supabase channels)
| Channel | Payload | Purpose |
| --- | --- | --- |
| `orders` | row inserts | Bell badge + toast |
| `abandoned_carts` | row inserts | Sidebar bell |
| `products` | row updates | Multi-user edit conflict warning |
| `notifications:user:<id>` | row inserts | Per-user notification panel |

## Webhooks (outbound)
Allow admins to plug in shipping providers, accounting, etc.
- `order.created`, `order.paid`, `order.shipped`, `order.refunded`
- `customer.created`
- `product.low_stock` (when stock < threshold)
- `cart.abandoned` (15 min after last activity)

## Idempotency
Mutations that have user-visible side effects (`/checkout`, `/orders/:id/refund`, `/team/invite`)
require an `Idempotency-Key` header.

## Rate limits
- Storefront write endpoints: 60 req/min/IP
- Admin: 600 req/min/user
- Email send / test: 10/min/user
