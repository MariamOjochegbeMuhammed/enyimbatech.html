-- ===== Types =====
CREATE TYPE public.app_role AS ENUM ('admin', 'customer');
CREATE TYPE public.product_condition AS ENUM ('Brand New', 'UK-Used');
CREATE TYPE public.order_status AS ENUM ('pending', 'confirmed', 'out_for_delivery', 'completed', 'cancelled');
CREATE TYPE public.delivery_method AS ENUM ('aba', 'pickup', 'waybill');
CREATE TYPE public.payment_method AS ENUM ('pay_on_delivery', 'bank_transfer');
CREATE TYPE public.payment_status AS ENUM ('pending', 'paid', 'refunded');

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END $$;

-- ===== Roles =====
CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  role public.app_role NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;

CREATE POLICY "Users read own roles, admins read all" ON public.user_roles
  FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()) OR (SELECT public.has_role((SELECT auth.uid()), 'admin')));

-- ===== Catalogue =====
CREATE TABLE public.categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  blurb text NOT NULL DEFAULT '',
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.categories TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.categories TO authenticated;
GRANT ALL ON public.categories TO service_role;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view categories" ON public.categories FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admins add categories" ON public.categories FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY "Admins edit categories" ON public.categories FOR UPDATE TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')))
  WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY "Admins delete categories" ON public.categories FOR DELETE TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')));

CREATE TABLE public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  category_id uuid NOT NULL REFERENCES public.categories(id) ON DELETE RESTRICT,
  name text NOT NULL,
  condition public.product_condition NOT NULL DEFAULT 'Brand New',
  details text NOT NULL DEFAULT '',
  highlights text[] NOT NULL DEFAULT '{}',
  price integer NOT NULL CHECK (price >= 0),
  stock_quantity integer NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
  is_active boolean NOT NULL DEFAULT true,
  is_featured boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX products_category_id_idx ON public.products (category_id);
CREATE TRIGGER products_set_updated_at BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
GRANT SELECT ON public.products TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.products TO authenticated;
GRANT ALL ON public.products TO service_role;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Visitors view visible products" ON public.products FOR SELECT TO anon USING (is_active);
CREATE POLICY "Signed-in view visible products, admins all" ON public.products FOR SELECT TO authenticated
  USING (is_active OR (SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY "Admins add products" ON public.products FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY "Admins edit products" ON public.products FOR UPDATE TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')))
  WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY "Admins delete products" ON public.products FOR DELETE TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')));

CREATE TABLE public.product_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  url text NOT NULL,
  alt text NOT NULL DEFAULT '',
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX product_images_product_id_idx ON public.product_images (product_id, sort_order);
GRANT SELECT ON public.product_images TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.product_images TO authenticated;
GRANT ALL ON public.product_images TO service_role;
ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view product images" ON public.product_images FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admins add product images" ON public.product_images FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY "Admins edit product images" ON public.product_images FOR UPDATE TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')))
  WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY "Admins delete product images" ON public.product_images FOR DELETE TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')));

-- ===== Customers =====
-- Account record, written only by server code.
CREATE TABLE public.customers (
  user_id uuid PRIMARY KEY,
  email text,
  created_at timestamptz NOT NULL DEFAULT now(),
  last_seen_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.customers TO authenticated;
GRANT ALL ON public.customers TO service_role;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Customers read own account, admins all" ON public.customers FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()) OR (SELECT public.has_role((SELECT auth.uid()), 'admin')));

-- Details the customer edits.
CREATE TABLE public.customer_profiles (
  user_id uuid PRIMARY KEY REFERENCES public.customers(user_id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT '' CHECK (char_length(full_name) <= 80),
  phone text NOT NULL DEFAULT '' CHECK (char_length(phone) <= 20),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TRIGGER customer_profiles_set_updated_at BEFORE UPDATE ON public.customer_profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
GRANT SELECT, INSERT, UPDATE ON public.customer_profiles TO authenticated;
GRANT ALL ON public.customer_profiles TO service_role;
ALTER TABLE public.customer_profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Customers read own profile, admins all" ON public.customer_profiles FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()) OR (SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY "Customers create own profile" ON public.customer_profiles FOR INSERT TO authenticated
  WITH CHECK (user_id = (SELECT auth.uid()));
CREATE POLICY "Customers edit own profile" ON public.customer_profiles FOR UPDATE TO authenticated
  USING (user_id = (SELECT auth.uid())) WITH CHECK (user_id = (SELECT auth.uid()));

-- ===== Delivery information =====
CREATE TABLE public.delivery_addresses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.customers(user_id) ON DELETE CASCADE,
  label text NOT NULL DEFAULT 'Home' CHECK (char_length(label) <= 40),
  recipient_name text NOT NULL CHECK (char_length(recipient_name) BETWEEN 1 AND 80),
  phone text NOT NULL CHECK (char_length(phone) BETWEEN 7 AND 20),
  address text NOT NULL CHECK (char_length(address) BETWEEN 1 AND 200),
  is_default boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX delivery_addresses_user_id_idx ON public.delivery_addresses (user_id, created_at DESC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.delivery_addresses TO authenticated;
GRANT ALL ON public.delivery_addresses TO service_role;
ALTER TABLE public.delivery_addresses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Customers read own addresses, admins all" ON public.delivery_addresses FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()) OR (SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY "Customers add own addresses" ON public.delivery_addresses FOR INSERT TO authenticated
  WITH CHECK (user_id = (SELECT auth.uid()));
CREATE POLICY "Customers edit own addresses" ON public.delivery_addresses FOR UPDATE TO authenticated
  USING (user_id = (SELECT auth.uid())) WITH CHECK (user_id = (SELECT auth.uid()));
CREATE POLICY "Customers delete own addresses" ON public.delivery_addresses FOR DELETE TO authenticated
  USING (user_id = (SELECT auth.uid()));

-- ===== Shopping carts =====
CREATE TABLE public.cart_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  quantity integer NOT NULL DEFAULT 1 CHECK (quantity BETWEEN 1 AND 10),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, product_id)
);
CREATE INDEX cart_items_product_id_idx ON public.cart_items (product_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.cart_items TO authenticated;
GRANT ALL ON public.cart_items TO service_role;
ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Customers read own cart" ON public.cart_items FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()));
CREATE POLICY "Customers add to own cart" ON public.cart_items FOR INSERT TO authenticated
  WITH CHECK (user_id = (SELECT auth.uid()));
CREATE POLICY "Customers change own cart" ON public.cart_items FOR UPDATE TO authenticated
  USING (user_id = (SELECT auth.uid())) WITH CHECK (user_id = (SELECT auth.uid()));
CREATE POLICY "Customers remove from own cart" ON public.cart_items FOR DELETE TO authenticated
  USING (user_id = (SELECT auth.uid()));

-- ===== Wishlists =====
CREATE TABLE public.wishlist_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, product_id)
);
CREATE INDEX wishlist_items_product_id_idx ON public.wishlist_items (product_id);
GRANT SELECT, INSERT, DELETE ON public.wishlist_items TO authenticated;
GRANT ALL ON public.wishlist_items TO service_role;
ALTER TABLE public.wishlist_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Customers read own wishlist" ON public.wishlist_items FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()));
CREATE POLICY "Customers add to own wishlist" ON public.wishlist_items FOR INSERT TO authenticated
  WITH CHECK (user_id = (SELECT auth.uid()));
CREATE POLICY "Customers remove from own wishlist" ON public.wishlist_items FOR DELETE TO authenticated
  USING (user_id = (SELECT auth.uid()));

-- ===== Orders =====
CREATE SEQUENCE public.order_number_seq START 1001;

CREATE TABLE public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number text NOT NULL UNIQUE DEFAULT ('ETH-' || lpad(nextval('public.order_number_seq')::text, 5, '0')),
  user_id uuid NOT NULL REFERENCES public.customers(user_id) ON DELETE RESTRICT,
  status public.order_status NOT NULL DEFAULT 'pending',
  subtotal integer NOT NULL CHECK (subtotal >= 0),
  total integer NOT NULL CHECK (total >= 0),
  delivery_method public.delivery_method NOT NULL,
  recipient_name text NOT NULL,
  phone text NOT NULL,
  delivery_address text NOT NULL DEFAULT '',
  note text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX orders_user_id_idx ON public.orders (user_id, created_at DESC);
CREATE INDEX orders_created_at_idx ON public.orders (created_at DESC);
CREATE TRIGGER orders_set_updated_at BEFORE UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
-- Orders are created and changed only through place_order / set_order_status.
GRANT SELECT ON public.orders TO authenticated;
GRANT ALL ON public.orders TO service_role;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Customers read own orders, admins all" ON public.orders FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()) OR (SELECT public.has_role((SELECT auth.uid()), 'admin')));

CREATE TABLE public.order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id uuid REFERENCES public.products(id) ON DELETE SET NULL,
  product_name text NOT NULL,
  product_condition public.product_condition NOT NULL,
  unit_price integer NOT NULL CHECK (unit_price >= 0),
  quantity integer NOT NULL CHECK (quantity > 0),
  line_total integer NOT NULL CHECK (line_total >= 0)
);
CREATE INDEX order_items_order_id_idx ON public.order_items (order_id);
CREATE INDEX order_items_product_id_idx ON public.order_items (product_id);
GRANT SELECT ON public.order_items TO authenticated;
GRANT ALL ON public.order_items TO service_role;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Customers read own order items, admins all" ON public.order_items FOR SELECT TO authenticated
  USING (
    order_id IN (SELECT id FROM public.orders WHERE user_id = (SELECT auth.uid()))
    OR (SELECT public.has_role((SELECT auth.uid()), 'admin'))
  );

-- ===== Payments =====
CREATE TABLE public.payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL UNIQUE REFERENCES public.orders(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  method public.payment_method NOT NULL,
  status public.payment_status NOT NULL DEFAULT 'pending',
  amount integer NOT NULL CHECK (amount >= 0),
  reference text NOT NULL DEFAULT '' CHECK (char_length(reference) <= 80),
  paid_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX payments_user_id_idx ON public.payments (user_id);
CREATE TRIGGER payments_set_updated_at BEFORE UPDATE ON public.payments
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
GRANT SELECT ON public.payments TO authenticated;
GRANT UPDATE (status, reference, paid_at) ON public.payments TO authenticated;
GRANT ALL ON public.payments TO service_role;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Customers read own payments, admins all" ON public.payments FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()) OR (SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY "Admins record payments" ON public.payments FOR UPDATE TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')))
  WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));

-- ===== Placing an order: prices and stock come from the database, never the browser =====
CREATE OR REPLACE FUNCTION public.place_order(
  _delivery_method public.delivery_method,
  _recipient_name text,
  _phone text,
  _delivery_address text,
  _note text
) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  _uid uuid := auth.uid();
  _order_id uuid;
  _subtotal integer;
  _lines integer;
  _updated integer;
  _short text;
BEGIN
  IF _uid IS NULL THEN RAISE EXCEPTION 'Sign in to place an order'; END IF;

  _recipient_name := btrim(coalesce(_recipient_name, ''));
  _phone := btrim(coalesce(_phone, ''));
  _delivery_address := btrim(coalesce(_delivery_address, ''));
  _note := btrim(coalesce(_note, ''));
  IF char_length(_recipient_name) NOT BETWEEN 1 AND 80 THEN RAISE EXCEPTION 'Please enter your name'; END IF;
  IF char_length(_phone) NOT BETWEEN 7 AND 20 THEN RAISE EXCEPTION 'Please enter a phone number we can reach you on'; END IF;
  IF _delivery_method = 'pickup' THEN
    _delivery_address := '';
  ELSIF char_length(_delivery_address) NOT BETWEEN 1 AND 200 THEN
    RAISE EXCEPTION 'Please tell us where to deliver';
  END IF;
  IF char_length(_note) > 300 THEN RAISE EXCEPTION 'Please shorten your note'; END IF;

  SELECT count(*), coalesce(sum(p.price * ci.quantity), 0)
    INTO _lines, _subtotal
    FROM public.cart_items ci JOIN public.products p ON p.id = ci.product_id
   WHERE ci.user_id = _uid;
  IF _lines = 0 THEN RAISE EXCEPTION 'Your cart is empty'; END IF;

  SELECT p.name INTO _short
    FROM public.cart_items ci JOIN public.products p ON p.id = ci.product_id
   WHERE ci.user_id = _uid AND (NOT p.is_active OR p.stock_quantity < ci.quantity)
   LIMIT 1;
  IF _short IS NOT NULL THEN RAISE EXCEPTION 'Not enough stock left for %', _short; END IF;

  -- The guarded update is the final word: a concurrent order that took the stock makes it miss a row.
  UPDATE public.products p
     SET stock_quantity = p.stock_quantity - ci.quantity
    FROM public.cart_items ci
   WHERE ci.user_id = _uid AND ci.product_id = p.id
     AND p.is_active AND p.stock_quantity >= ci.quantity;
  GET DIAGNOSTICS _updated = ROW_COUNT;
  IF _updated <> _lines THEN RAISE EXCEPTION 'Some items just sold out. Please review your cart'; END IF;

  INSERT INTO public.customers (user_id) VALUES (_uid) ON CONFLICT (user_id) DO NOTHING;

  INSERT INTO public.orders (user_id, subtotal, total, delivery_method, recipient_name, phone, delivery_address, note)
  VALUES (_uid, _subtotal, _subtotal, _delivery_method, _recipient_name, _phone, _delivery_address, _note)
  RETURNING id INTO _order_id;

  INSERT INTO public.order_items (order_id, product_id, product_name, product_condition, unit_price, quantity, line_total)
  SELECT _order_id, p.id, p.name, p.condition, p.price, ci.quantity, p.price * ci.quantity
    FROM public.cart_items ci JOIN public.products p ON p.id = ci.product_id
   WHERE ci.user_id = _uid;

  INSERT INTO public.payments (order_id, user_id, method, amount)
  VALUES (
    _order_id, _uid,
    CASE WHEN _delivery_method = 'waybill' THEN 'bank_transfer'::public.payment_method
         ELSE 'pay_on_delivery'::public.payment_method END,
    _subtotal
  );

  DELETE FROM public.cart_items WHERE user_id = _uid;
  RETURN _order_id;
END $$;

-- Admins move an order along; a customer may only cancel their own pending order. Cancelling restocks.
CREATE OR REPLACE FUNCTION public.set_order_status(_order_id uuid, _status public.order_status)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  _uid uuid := auth.uid();
  _order public.orders%ROWTYPE;
BEGIN
  IF _uid IS NULL THEN RAISE EXCEPTION 'Sign in first'; END IF;
  SELECT * INTO _order FROM public.orders WHERE id = _order_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Order not found'; END IF;

  IF NOT public.has_role(_uid, 'admin') THEN
    IF _order.user_id <> _uid THEN RAISE EXCEPTION 'Order not found'; END IF;
    IF _status <> 'cancelled' OR _order.status <> 'pending' THEN
      RAISE EXCEPTION 'Only an order that is still pending can be cancelled';
    END IF;
  END IF;

  IF _order.status = _status THEN RETURN; END IF;
  IF _order.status IN ('cancelled', 'completed') THEN RAISE EXCEPTION 'This order is already closed'; END IF;

  UPDATE public.orders SET status = _status WHERE id = _order_id;
  IF _status = 'cancelled' THEN
    UPDATE public.products p
       SET stock_quantity = p.stock_quantity + oi.quantity
      FROM public.order_items oi
     WHERE oi.order_id = _order_id AND oi.product_id = p.id;
  END IF;
END $$;

REVOKE EXECUTE ON FUNCTION public.place_order(public.delivery_method, text, text, text, text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.place_order(public.delivery_method, text, text, text, text) TO authenticated, service_role;
REVOKE EXECUTE ON FUNCTION public.set_order_status(uuid, public.order_status) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.set_order_status(uuid, public.order_status) TO authenticated, service_role;

-- ===== Product photo storage: only admins write =====
CREATE POLICY "Admins upload product photos" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'product-images' AND (SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY "Admins replace product photos" ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'product-images' AND (SELECT public.has_role((SELECT auth.uid()), 'admin')))
  WITH CHECK (bucket_id = 'product-images' AND (SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY "Admins remove product photos" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'product-images' AND (SELECT public.has_role((SELECT auth.uid()), 'admin')));

-- Every policy that calls has_role must be TO authenticated before this revoke.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_policies WHERE roles && ARRAY['public', 'anon']::name[] AND concat(qual, ' ', with_check) ~ '(^|[^A-Za-z0-9_.]|public\.)has_role\(') THEN
    RAISE EXCEPTION 'a policy that calls has_role still applies to anon: add to authenticated before this revoke';
  END IF;
END $$;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

-- ===== Starting rows =====
INSERT INTO public.categories (id, slug, name, blurb, sort_order) VALUES
  ('a0000000-0000-4000-8000-000000000001', 'smartphones', 'Smartphones', 'Brand new & UK-used', 1),
  ('a0000000-0000-4000-8000-000000000002', 'laptops', 'Laptops & Workstations', 'For work, school and hustle', 2),
  ('a0000000-0000-4000-8000-000000000003', 'accessories', 'Accessories & Audio', 'Original chargers, power and sound', 3);

INSERT INTO public.products (slug, category_id, name, condition, details, highlights, price, stock_quantity, is_featured, created_at) VALUES
  ('iphone-13', 'a0000000-0000-4000-8000-000000000001', 'iPhone 13 (128GB)', 'UK-Used', 'Clean, Face ID active, 90%+ battery health.', ARRAY['128GB storage','Face ID active','90%+ battery health','Clean UK-used condition'], 620000, 5, true, now() - interval '8 minutes'),
  ('galaxy-a55', 'a0000000-0000-4000-8000-000000000001', 'Samsung Galaxy A55 5G', 'Brand New', '8GB RAM / 256GB ROM, 1-year warranty.', ARRAY['8GB RAM','256GB ROM','5G ready','1-year warranty'], 540000, 5, true, now() - interval '7 minutes'),
  ('redmi-note-13-pro', 'a0000000-0000-4000-8000-000000000001', 'Redmi Note 13 Pro', 'Brand New', '200MP camera, 67W fast charging.', ARRAY['200MP camera','67W fast charging'], 360000, 5, false, now() - interval '6 minutes'),
  ('elitebook-840-g6', 'a0000000-0000-4000-8000-000000000002', 'HP EliteBook 840 G6', 'UK-Used', 'Core i5, 16GB RAM, 512GB SSD, backlit keyboard.', ARRAY['Intel Core i5','16GB RAM','512GB SSD','Backlit keyboard'], 380000, 5, true, now() - interval '5 minutes'),
  ('macbook-air-m1', 'a0000000-0000-4000-8000-000000000002', 'Apple MacBook Air M1 (2020)', 'UK-Used', '8GB RAM, 256GB SSD, Space Gray.', ARRAY['Apple M1 chip','8GB RAM','256GB SSD','Space Gray'], 850000, 5, false, now() - interval '4 minutes'),
  ('oraimo-freepods-4', 'a0000000-0000-4000-8000-000000000003', 'Oraimo FreePods 4', 'Brand New', 'Active noise cancellation, heavy bass.', ARRAY['Active noise cancellation','Heavy bass'], 42000, 5, true, now() - interval '3 minutes'),
  ('anker-power-bank', 'a0000000-0000-4000-8000-000000000003', 'Anker 20,000mAh Power Bank', 'Brand New', 'Fast charging, dual USB output.', ARRAY['20,000mAh capacity','Fast charging','Dual USB output'], 38000, 5, false, now() - interval '2 minutes'),
  ('usb-c-adapter', 'a0000000-0000-4000-8000-000000000003', 'Original 20W USB-C Power Adapter', 'Brand New', 'Fast charger for iPhone & iPad.', ARRAY['20W USB-C output','Fast charger for iPhone & iPad'], 25000, 5, false, now() - interval '1 minute');

INSERT INTO public.product_images (product_id, url, alt)
SELECT p.id, v.url, p.name || ', ' || p.condition::text
FROM (VALUES
  ('iphone-13', '/__l5e/assets-v1/e813b25d-613f-4ac0-8f1d-181166643461/iphone-13.jpg'),
  ('galaxy-a55', '/__l5e/assets-v1/f8374d9e-362b-4ede-9817-ad7c426120cb/galaxy-a55.jpg'),
  ('redmi-note-13-pro', '/__l5e/assets-v1/51d6a0ff-f301-4869-9f58-1a6de2b2ad51/redmi-note-13.jpg'),
  ('elitebook-840-g6', '/__l5e/assets-v1/86c0fd36-643d-4e58-a746-8caa2306d7db/elitebook.jpg'),
  ('macbook-air-m1', '/__l5e/assets-v1/3255310d-845b-4f04-9fe9-1887c57a6a81/macbook-air.jpg'),
  ('oraimo-freepods-4', '/__l5e/assets-v1/0bcc3d7c-b8e3-4730-aa9f-67c433206dfa/freepods.jpg'),
  ('anker-power-bank', '/__l5e/assets-v1/0a6ed892-87aa-4f16-80a0-ac5dfffff487/powerbank.jpg'),
  ('usb-c-adapter', '/__l5e/assets-v1/f7991cd5-3142-443a-8f34-15dc09b1d280/adapter.jpg')
) AS v(slug, url)
JOIN public.products p ON p.slug = v.slug;

-- The project owner's account is the first admin.
INSERT INTO public.user_roles (user_id, role)
VALUES ('c1b920d0-c77e-4f90-90b8-50f6ba46ae99', 'admin')
ON CONFLICT (user_id, role) DO NOTHING;