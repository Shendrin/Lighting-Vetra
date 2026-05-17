-- AURALUX — PostgreSQL schema sketch
-- Reference schema for the admin prototype. Pair with Supabase Auth + RLS.
-- Conventions: snake_case, plural tables, id uuid PK, created_at/updated_at on every row,
-- soft delete via deleted_at where useful.

-- ============================================================
-- ENUMS
-- ============================================================
CREATE TYPE product_status AS ENUM ('draft', 'active', 'archived', 'oos');
CREATE TYPE order_status   AS ENUM ('pending','paid','processing','ready','shipped','completed','cancelled','refunded','failed');
CREATE TYPE payment_status AS ENUM ('pending','paid','cancelled','refunded','failed');
CREATE TYPE coupon_type    AS ENUM ('percent','amount','shipping');
CREATE TYPE coupon_scope   AS ENUM ('all','category','collection','products');
CREATE TYPE cms_status     AS ENUM ('draft','published');
CREATE TYPE cart_status    AS ENUM ('active','sent','recovered','expired');
CREATE TYPE media_kind     AS ENUM ('image','video','pdf');
CREATE TYPE menu_location  AS ENUM ('header','footer','mobile');

-- ============================================================
-- CATALOG
-- ============================================================
CREATE TABLE categories (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id   uuid REFERENCES categories(id) ON DELETE SET NULL,
  name        text NOT NULL,
  slug        text NOT NULL UNIQUE,
  description text,
  image_id    uuid REFERENCES media(id) ON DELETE SET NULL,
  sort_order  int  DEFAULT 0,
  visible     boolean DEFAULT true,
  seo_title   text,
  seo_desc    text,
  created_at  timestamptz DEFAULT now(),
  updated_at  timestamptz DEFAULT now(),
  deleted_at  timestamptz
);

CREATE TABLE collections (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name        text NOT NULL,
  slug        text NOT NULL UNIQUE,
  description text,
  image_id    uuid REFERENCES media(id) ON DELETE SET NULL,
  featured    boolean DEFAULT false,
  visible     boolean DEFAULT true,
  sort_order  int DEFAULT 0,
  created_at  timestamptz DEFAULT now(),
  updated_at  timestamptz DEFAULT now()
);

CREATE TABLE products (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title           text NOT NULL,
  slug            text NOT NULL UNIQUE,
  brand           text,
  category_id     uuid REFERENCES categories(id) ON DELETE SET NULL,
  status          product_status DEFAULT 'draft',
  short_desc      text,
  long_desc       text,            -- HTML, sanitized server-side
  designer        text,
  year            int,
  country         text,
  sku             text UNIQUE,
  barcode         text,
  price           numeric(10,2) NOT NULL,
  compare_at      numeric(10,2),
  cost            numeric(10,2),
  vat_pct         numeric(5,2) DEFAULT 17,
  stock           int DEFAULT 0,
  track_inventory boolean DEFAULT true,
  allow_oos       boolean DEFAULT false,
  weight_kg       numeric(8,3),
  shipping_profile text DEFAULT 'standard',
  warranty        text,
  return_policy   text,
  seo_title       text,
  seo_desc        text,
  og_image_id     uuid REFERENCES media(id) ON DELETE SET NULL,
  tags            text[] DEFAULT '{}',
  badges          text[] DEFAULT '{}',
  specs           jsonb DEFAULT '[]'::jsonb,  -- [{k,v}]
  faq             jsonb DEFAULT '[]'::jsonb,  -- [{q,a}]
  created_by      uuid REFERENCES admin_users(id),
  updated_by      uuid REFERENCES admin_users(id),
  created_at      timestamptz DEFAULT now(),
  updated_at      timestamptz DEFAULT now(),
  deleted_at      timestamptz
);
CREATE INDEX products_status_idx   ON products(status);
CREATE INDEX products_category_idx ON products(category_id);
CREATE INDEX products_brand_idx    ON products(brand);

CREATE TABLE product_collections (
  product_id    uuid REFERENCES products(id) ON DELETE CASCADE,
  collection_id uuid REFERENCES collections(id) ON DELETE CASCADE,
  sort_order    int DEFAULT 0,
  PRIMARY KEY (product_id, collection_id)
);

-- Variant option groups (size, color, material, finish, custom)
CREATE TABLE product_options (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid REFERENCES products(id) ON DELETE CASCADE,
  name       text NOT NULL,        -- "Color"
  values     text[] NOT NULL,      -- ["Black","White","Orange"]
  sort_order int DEFAULT 0
);

-- One row per generated variant (cartesian product of all options for the product)
CREATE TABLE product_variants (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id  uuid REFERENCES products(id) ON DELETE CASCADE,
  title       text NOT NULL,             -- "Black · Large"
  sku         text UNIQUE,
  barcode     text,
  price       numeric(10,2),
  sale_price  numeric(10,2),
  stock       int DEFAULT 0,
  weight_kg   numeric(8,3),
  image_id    uuid REFERENCES media(id) ON DELETE SET NULL,
  options     jsonb NOT NULL,            -- {color:"Black", size:"L"}
  sort_order  int DEFAULT 0
);
CREATE INDEX product_variants_product_idx ON product_variants(product_id);

CREATE TABLE product_images (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid REFERENCES products(id) ON DELETE CASCADE,
  media_id   uuid REFERENCES media(id) ON DELETE CASCADE,
  featured   boolean DEFAULT false,
  sort_order int DEFAULT 0
);

-- ============================================================
-- CUSTOMERS
-- ============================================================
CREATE TABLE customers (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id uuid UNIQUE,        -- nullable for guest checkouts
  name         text NOT NULL,
  email        text UNIQUE,
  phone        text,
  city         text,
  marketing    boolean DEFAULT false,
  tags         text[] DEFAULT '{}',
  notes        text,
  created_at   timestamptz DEFAULT now(),
  updated_at   timestamptz DEFAULT now(),
  deleted_at   timestamptz
);

CREATE TABLE customer_addresses (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid REFERENCES customers(id) ON DELETE CASCADE,
  label       text,
  name        text,
  phone       text,
  street      text,
  city        text,
  postcode    text,
  country     text DEFAULT 'IL',
  is_default  boolean DEFAULT false
);

-- ============================================================
-- ORDERS
-- ============================================================
CREATE TABLE orders (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  number              text NOT NULL UNIQUE,
  customer_id         uuid REFERENCES customers(id) ON DELETE SET NULL,
  status              order_status DEFAULT 'pending',
  payment_status      payment_status DEFAULT 'pending',
  payment_method      text,
  fulfillment_status  text,
  tracking_number     text,
  subtotal            numeric(12,2) NOT NULL,
  coupon_id           uuid REFERENCES coupons(id) ON DELETE SET NULL,
  coupon_code         text,
  discount            numeric(12,2) DEFAULT 0,
  shipping            numeric(12,2) DEFAULT 0,
  vat                 numeric(12,2) NOT NULL,
  total               numeric(12,2) NOT NULL,
  notes_customer      text,
  notes_internal      text,
  ship_to             jsonb NOT NULL,
  bill_to             jsonb NOT NULL,
  created_at          timestamptz DEFAULT now(),
  updated_at          timestamptz DEFAULT now()
);
CREATE INDEX orders_customer_idx    ON orders(customer_id);
CREATE INDEX orders_status_idx      ON orders(status);
CREATE INDEX orders_created_at_idx  ON orders(created_at DESC);

CREATE TABLE order_items (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id    uuid REFERENCES orders(id) ON DELETE CASCADE,
  product_id  uuid REFERENCES products(id) ON DELETE SET NULL,
  variant_id  uuid REFERENCES product_variants(id) ON DELETE SET NULL,
  title       text NOT NULL,        -- snapshot
  brand       text,                 -- snapshot
  variant_title text,               -- snapshot
  sku         text,                 -- snapshot
  qty         int NOT NULL,
  price       numeric(10,2) NOT NULL  -- snapshot of unit price at time of order
);

CREATE TABLE order_events (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id    uuid REFERENCES orders(id) ON DELETE CASCADE,
  kind        text NOT NULL,         -- created|paid|processing|shipped|completed|refunded|cancelled|note
  message     text,
  data        jsonb,
  created_by  uuid REFERENCES admin_users(id),
  created_at  timestamptz DEFAULT now()
);
CREATE INDEX order_events_order_idx ON order_events(order_id, created_at);

-- ============================================================
-- COUPONS
-- ============================================================
CREATE TABLE coupons (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code            text NOT NULL UNIQUE,
  description     text,
  type            coupon_type NOT NULL,
  value           numeric(10,2) NOT NULL,
  min_order       numeric(10,2) DEFAULT 0,
  max_discount    numeric(10,2),
  usage_limit     int,
  per_customer    int DEFAULT 1,
  usage_count     int DEFAULT 0,
  starts_at       timestamptz,
  ends_at         timestamptz,
  active          boolean DEFAULT true,
  scope           coupon_scope DEFAULT 'all',
  scope_ref       text,             -- category_id / collection_id / null when scope='all'
  first_order_only boolean DEFAULT false,
  automatic       boolean DEFAULT false,
  free_shipping   boolean DEFAULT false,
  created_at      timestamptz DEFAULT now(),
  updated_at      timestamptz DEFAULT now()
);

CREATE TABLE coupon_usage (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  coupon_id    uuid REFERENCES coupons(id) ON DELETE CASCADE,
  customer_id  uuid REFERENCES customers(id) ON DELETE SET NULL,
  order_id     uuid REFERENCES orders(id) ON DELETE CASCADE,
  used_at      timestamptz DEFAULT now()
);

-- ============================================================
-- ABANDONED CARTS
-- ============================================================
CREATE TABLE abandoned_carts (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id     uuid REFERENCES customers(id) ON DELETE SET NULL,
  email           text,
  phone           text,
  items           jsonb NOT NULL,    -- [{product_id, variant_id, qty, price}]
  total           numeric(12,2) NOT NULL,
  status          cart_status DEFAULT 'active',
  recovery_coupon text,
  recovered_at    timestamptz,
  last_activity   timestamptz DEFAULT now(),
  created_at      timestamptz DEFAULT now()
);
CREATE INDEX abandoned_status_idx ON abandoned_carts(status);

-- ============================================================
-- EMAIL TEMPLATES
-- ============================================================
CREATE TABLE email_templates (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key         text NOT NULL UNIQUE,    -- order_confirmation, abandoned_cart, ...
  name        text NOT NULL,
  subject     text NOT NULL,
  preview     text,
  body        text NOT NULL,           -- handlebars-style {{vars}}
  active      boolean DEFAULT true,
  updated_by  uuid REFERENCES admin_users(id),
  updated_at  timestamptz DEFAULT now()
);

-- ============================================================
-- CMS
-- ============================================================
CREATE TABLE cms_pages (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title           text NOT NULL,
  slug            text NOT NULL UNIQUE,
  status          cms_status DEFAULT 'draft',
  seo_title       text,
  seo_desc        text,
  featured_image_id uuid REFERENCES media(id) ON DELETE SET NULL,
  blocks          jsonb DEFAULT '[]'::jsonb,  -- [{id, type, data}]
  edited_by       uuid REFERENCES admin_users(id),
  created_at      timestamptz DEFAULT now(),
  updated_at      timestamptz DEFAULT now()
);

-- Optional normalized blocks if you don't want to keep it in jsonb:
CREATE TABLE cms_blocks (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  page_id     uuid REFERENCES cms_pages(id) ON DELETE CASCADE,
  type        text NOT NULL,    -- hero|text|imagetext|video|carousel|collection|faq|...
  data        jsonb NOT NULL,
  sort_order  int DEFAULT 0
);
CREATE INDEX cms_blocks_page_idx ON cms_blocks(page_id, sort_order);

-- ============================================================
-- NAVIGATION
-- ============================================================
CREATE TABLE menus (
  id        uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  location  menu_location NOT NULL UNIQUE
);

CREATE TABLE menu_items (
  id        uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  menu_id   uuid REFERENCES menus(id) ON DELETE CASCADE,
  parent_id uuid REFERENCES menu_items(id) ON DELETE CASCADE,
  label     text NOT NULL,
  href      text NOT NULL,
  sort_order int DEFAULT 0
);
CREATE INDEX menu_items_menu_idx ON menu_items(menu_id, sort_order);

-- ============================================================
-- MEDIA
-- ============================================================
CREATE TABLE media (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  storage_path text NOT NULL,
  filename     text NOT NULL,
  kind         media_kind NOT NULL,
  size_bytes   int,
  mime         text,
  width        int,
  height       int,
  alt          text,
  tags         text[] DEFAULT '{}',
  uploaded_by  uuid REFERENCES admin_users(id),
  created_at   timestamptz DEFAULT now()
);

-- Optional usage index — populate from triggers when you reference a media row
CREATE TABLE media_usages (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  media_id   uuid REFERENCES media(id) ON DELETE CASCADE,
  entity     text NOT NULL,  -- 'product' | 'page' | 'category'
  entity_id  uuid NOT NULL
);
CREATE INDEX media_usages_media_idx ON media_usages(media_id);

-- ============================================================
-- ADMIN, ROLES, AUDIT
-- ============================================================
CREATE TABLE admin_users (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id uuid UNIQUE,
  name         text NOT NULL,
  email        text NOT NULL UNIQUE,
  role_id      uuid REFERENCES roles(id) ON DELETE SET NULL,
  active       boolean DEFAULT true,
  last_seen    timestamptz,
  created_at   timestamptz DEFAULT now()
);

CREATE TABLE roles (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key         text NOT NULL UNIQUE,  -- owner, admin, manager, editor, support
  name        text NOT NULL,
  description text,
  permissions text[] NOT NULL DEFAULT '{}'  -- or jsonb with finer grain
);

CREATE TABLE activity_log (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid REFERENCES admin_users(id) ON DELETE SET NULL,
  action      text NOT NULL,        -- created|updated|deleted|published
  entity      text NOT NULL,        -- product|order|coupon|cms_page|...
  entity_id   uuid,
  data        jsonb,
  created_at  timestamptz DEFAULT now()
);
CREATE INDEX activity_log_created_idx ON activity_log(created_at DESC);

CREATE TABLE notifications (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient_id uuid REFERENCES admin_users(id) ON DELETE CASCADE,
  kind        text NOT NULL,        -- order|cart|stock|customer
  message     text NOT NULL,
  href        text,
  read        boolean DEFAULT false,
  created_at  timestamptz DEFAULT now()
);
CREATE INDEX notifications_recipient_idx ON notifications(recipient_id, read, created_at DESC);

-- ============================================================
-- STORE SETTINGS — singleton row (where id=1)
-- ============================================================
CREATE TABLE store_settings (
  id             int PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  name           text NOT NULL,
  logo_id        uuid REFERENCES media(id),
  favicon_id     uuid REFERENCES media(id),
  email          text,
  phone          text,
  whatsapp       text,
  address        text,
  currency       text DEFAULT 'NIS',
  vat_pct        numeric(5,2) DEFAULT 17,
  free_ship_from numeric(10,2) DEFAULT 400,
  shipping_cost  numeric(10,2) DEFAULT 39,
  email_from     text,
  email_from_name text,
  social         jsonb DEFAULT '{}'::jsonb,
  seo_title      text,
  seo_desc       text,
  updated_at     timestamptz DEFAULT now()
);

-- ============================================================
-- ROW LEVEL SECURITY (Supabase)
-- ============================================================
-- Public can read published storefront data
-- ALTER TABLE products ENABLE ROW LEVEL SECURITY;
-- CREATE POLICY public_read_active_products ON products FOR SELECT USING (status='active' AND deleted_at IS NULL);
--
-- Customers can read/update their own profile + orders
-- CREATE POLICY customer_own ON customers FOR ALL USING (auth.uid() = auth_user_id);
-- CREATE POLICY customer_own_orders ON orders FOR SELECT USING (
--   customer_id IN (SELECT id FROM customers WHERE auth_user_id = auth.uid())
-- );
--
-- Admin tables require admin_users membership with appropriate role.
-- Use a SECURITY DEFINER function like has_permission('orders.read') to gate access.
