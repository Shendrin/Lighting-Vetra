# AURALUX — Component Inventory

All components used in the admin prototype. Use this as a build target when re-implementing
in your real stack (React + Tailwind + Supabase recommended).

## Design Tokens

```css
--bg:#F5F1EA;          /* cream — page background */
--surface:#FFFFFF;
--surface-2:#EFE9DD;   /* subtle tinted card */
--surface-3:#E5DFD2;
--ink:#1A1815;
--ink-soft:#3F3D38;
--muted:rgba(26,24,21,0.55);
--rule:rgba(26,24,21,0.16);
--rule-soft:rgba(26,24,21,0.08);
--brand:#E84A1F;       /* vermillion */
--brand-soft:#FCE9E1;
--brand-ink:#F5F1EA;
--positive:#3B7D4F; --positive-soft:#E0EFE2;
--warn:#B97214;     --warn-soft:#F5E6CB;
--negative:#B23A1E; --negative-soft:#F5DDD3;
--info:#2A5E9E;     --info-soft:#DCE5F2;
```

**Type**: `Heebo` 300–700 (body), `Frank Ruhl Libre` 400–700 (display, `.serif` class), `JetBrains Mono` (codes, numbers).

**Radii**: 8 / 10 / 12 / 14 / 18 / 999.
**Spacing**: 4 / 6 / 8 / 10 / 12 / 14 / 16 / 20 / 24 / 32 / 48.
**Z-index**: topbar 50 · menu 90 · modal 120 · drawer 130 · command palette 140 · toast 200.

---

## Primitives — `admin/ui.jsx`

### `<Btn>`
| Prop | Type | Notes |
| --- | --- | --- |
| `kind` | `'primary'\|'secondary'\|'ghost'\|'soft'\|'link'\|'danger'\|'danger-ghost'` | default `'secondary'` |
| `size` | `'sm'\|'md'\|'lg'` | default `'md'` |
| `icon`, `iconRight` | ReactNode | leading/trailing icon |
| `full` | bool | width 100% |
| `danger` | bool | flips primary to red |
| `disabled` | bool | |
| `onClick` | fn | |

### `<IconBtn>`
| Prop | Type |
| --- | --- |
| `children` | icon |
| `label` | string — for aria + tooltip |
| `onClick` | fn |
| `size` | number — defaults 36 |

### `<Input>` / `<Textarea>` / `<Select>`
Form fields. `<Input>` supports `prefix`/`suffix` slots (great for ₪, units, inline buttons).
`<Select>` accepts `options: (string|{value,label})[]`.

### `<Field>`
Wraps a control with label / hint / error / `optional` indicator.

### `<Toggle>` / `<Checkbox>`
Standalone or with `label`/`description`.

### `<Badge>`
| Prop | Type |
| --- | --- |
| `tone` | `'muted'\|'positive'\|'warn'\|'negative'\|'info'\|'brand'\|'outline'` |
| `dot` | bool — leading dot |
| `size` | `'sm'\|'md'` |

### `<Card>`
| Prop | Type |
| --- | --- |
| `title`, `action`, `footer` | ReactNode |
| `pad` | number — body padding (default 20) |
| `surfaceTone` | `'cream'` to use `--surface-2` background |

### `<PageHeader>`
| Prop | Type |
| --- | --- |
| `title` | string |
| `subtitle` | ReactNode |
| `breadcrumb` | `{label, href}[]` |
| `actions` | ReactNode |
| `eyebrow` | string |

### `<StatCard>`
KPI tile. `label`, `value`, `delta`, `deltaTone`, `icon`, `foot`, `accent`.

### `<Modal>` / `<Drawer>` / `<useConfirm()>`
Modal sizes `sm|md|lg|xl`. Drawer slides from the inline-start (RTL → right). `useConfirm()`
returns `{ Confirm, ask({title, body, onConfirm, danger, confirmLabel}) }`.

### `<Tabs>`
| Prop | Type |
| --- | --- |
| `tabs` | `{value, label, count?}[]` |
| `value`, `onChange` | controlled |

### `<Menu>`
Dropdown menu — `trigger` ReactNode + `items: ({label, icon, onClick, danger} \| '---')[]`.

### `<EmptyState>`
`icon`, `title`, `body`, `action`.

### `<Sparkline>` / `<BarChart>`
Pure SVG, no deps. `<Sparkline data={number[]}/>`. `<BarChart data={{label,value}[]}/>`.

### `<Table>`
| Prop | Type |
| --- | --- |
| `columns` | `{label, key?, render?, width?}[]` |
| `rows` | record[] (must have stable `id` for selection) |
| `selectable` | bool |
| `selected`, `onSelect` | controlled selection array |
| `onRowClick` | fn |
| `emptyState` | ReactNode |

### `<SearchInput>` / `<MediaTile>`
Convenience wrappers.

### Global helpers
- `toast(msg, tone?)` — emit a toast (mount `<ToastHost/>` once).
- `<ToastHost/>` — render at app root.

---

## Shell — `admin/shell.jsx`

### `<Topbar>`
Sticky horizontal nav with logo, primary nav, utilities (search/notifications/storefront link/user menu), and a sub-tab row for sections that have one.

### `<Page max?>`
Main container; centres content at max 1600px with 32px horizontal padding.

### `<AuthScreen onLogin>`
2-column login. Brand panel left, form right. Demo accepts any credentials.

### `<NotificationsPanel open onClose>`
Right-side drawer of `notifications` rows from DB.

### `<CommandPalette open onClose onNav>`
⌘K palette searching products / orders / customers / cms in one place.

### `NAV_ITEMS`
Source of truth for primary navigation. Each entry: `{ key, label, icon, path, sub?: [{key,label,path}] }`.

---

## Icons — `admin/icons.jsx`

`<Icon d />` base, plus `I.<name>` namespaced shortcuts. 35+ icons:

`dashboard, box, layers, cart, users, tag, cartX, mail, file, menu, bar, image,
shield, settings, bell, search, plus, x, check, chevDown, chevLeft, chevRight,
arrowLeft, arrowRight, arrowUpRight, trash, copy, edit, more, drag, filter, sort,
eye, download, upload, external, print, store, logout, alert, star, truck, credit,
refresh, grip, calendar, trend, trendDown, globe, link, send`

All accept `size`, `style`, `className`, `sw` (stroke width).

---

## Pages — module map

| Path | File | Component | Key features |
| --- | --- | --- | --- |
| `/`               | `dashboard.jsx`       | `<Dashboard>`       | KPIs, 12-week chart, recent orders, bestsellers, low stock, abandoned, quick actions |
| `/products`       | `products.jsx`        | `<ProductsList>`    | Tabs, filters (cat/coll/stock/search), bulk publish/unpublish/dup/archive/delete |
| `/products/:id`   | `product-editor.jsx`  | `<ProductEditor>`   | 6 tabs (general/images/pricing/variants/seo/faq), variant matrix, rich text |
| `/categories`     | `products.jsx`        | `<CategoriesList>`  | Drag-reorder, inline edit modal, visibility toggle |
| `/collections`    | `products.jsx`        | `<CollectionsList>` | Card grid |
| `/media`          | `extras.jsx`          | `<MediaLibrary>`    | Grid, filters, detail drawer with usages |
| `/orders`         | `orders.jsx`          | `<OrdersList>`      | Tabs by status, advanced filters, export |
| `/orders/:id`     | `orders.jsx`          | `<OrderDetail>`     | Items, fulfillment, timeline, customer & address sidebars, status menu, refund |
| `/abandoned`      | `extras.jsx`          | `<AbandonedCarts>`  | KPIs, recovery emails, mark recovered |
| `/customers`      | `customers.jsx`       | `<CustomersList>`   | Avatars, RTL email, tags, marketing |
| `/customers/:id`  | `customers.jsx`       | `<CustomerDetail>`  | Orders / addresses / notes tabs |
| `/coupons`        | `coupons.jsx`         | `<CouponsList>`     | Tabs, scope, usage progress bars, toggle active |
| `/coupons/:id`    | `coupons.jsx`         | `<CouponEditor>`    | Visual builder, live preview chip, all 4 discount types |
| `/emails`         | `extras.jsx`          | `<EmailTemplatesList>` | 10 template cards |
| `/emails/:id`     | `extras.jsx`          | `<EmailEditor>`     | Subject/preview/body, variable chips, live inbox preview |
| `/cms`            | `cms.jsx`             | `<CmsList>`         | Pages list w/ status tabs |
| `/cms/:id`        | `page-builder.jsx`    | `<PageBuilder>`     | **SIGNATURE**: drag-reorder blocks, 12 block types, live preview at 3 widths |
| `/menus`          | `extras.jsx`          | `<MenusEditor>`     | Header/footer tree editor |
| `/reports`        | `extras.jsx`          | `<Reports>`         | Sales chart, by-category bars, bestsellers/slow movers, coupon usage |
| `/settings`       | `settings.jsx`        | `<Settings>`        | Anchor sub-nav, general/contact/finance/shipping/email/social/SEO |
| `/team`           | `extras.jsx`          | `<TeamList>`        | Invite modal, role badges, last seen |
| `/roles`          | `extras.jsx`          | `<RolesList>`       | Permissions matrix |

---

## CMS Page Builder — block schema

Every block: `{ id: uuid, type, data }`. Data shape per type:

```ts
type Block =
  | { type:'hero',         data:{ eyebrow?, title, subtitle?, ctaLabel?, ctaHref?, image, layout:'right'|'left'|'full' } }
  | { type:'text',         data:{ body, align:'right'|'center'|'left' } }
  | { type:'imagetext',    data:{ title, body, image, layout:'right'|'left', ctaLabel?, ctaHref? } }
  | { type:'video',        data:{ url, caption?, ratio:'16/9'|'4/3'|'1/1'|'21/9' } }
  | { type:'carousel',     data:{ title, collectionId, limit:number } }
  | { type:'collection',   data:{ title, collectionId, columns:number } }
  | { type:'faq',          data:{ title, items:{q,a}[] } }
  | { type:'testimonials', data:{ title, items:{quote,author,role}[] } }
  | { type:'features',     data:{ title, items:{icon,title,body}[] } }
  | { type:'cta',          data:{ title, body?, ctaLabel?, ctaHref?, tone:'brand'|'ink'|'cream' } }
  | { type:'banner',       data:{ text, tone:'brand'|'ink'|'cream' } }
  | { type:'gallery',      data:{ title, items:{tone,label}[] } };
```

The storefront renders these via a `BlockRenderer` switch — replicate `BlockPreview` in `page-builder.jsx` on the public site.

---

## State management

The prototype uses an in-memory `DB` object with `useDB()` hook + `update(mutate)` and `localStorage` persistence (`data.jsx`). Replace with:
- React Query / RTK Query / Zustand + SWR for cached fetches against the API
- Supabase Realtime subscriptions on `orders`, `abandoned_carts`, `notifications`

`update(db => mutate)` → equivalent of a `PATCH` mutation + cache invalidation.

---

## RTL & i18n

The prototype is Hebrew-only and uses `dir="rtl"`. To localize:
- Wrap all strings via `t('key')` (i18next or similar).
- Mirror layouts come for free from `dir` — only watch for `transform: translateX` and inline numbers (`direction:'ltr'` on those spans, as already done for emails/phones/SKUs).
- Preserve `--brand` tokens; localize only copy and number formatting (`fmtNIS`).

---

## Accessibility checklist for build-out

- All interactive elements have `aria-label` if icon-only
- Focus-visible ring via `*:focus-visible { outline: 2px solid var(--brand); }` already applied
- Tables: header `<th>` cells, sortable headers should add `aria-sort`
- Modals: trap focus, restore on close (use `react-aria` or `radix-ui/react-dialog`)
- Toggles use `role="switch" aria-checked`
- Color contrast: vermillion on white ≈ 4.6:1 — keep for text on cream; switch to ink for body
