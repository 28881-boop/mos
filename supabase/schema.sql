-- ==============================================================================
-- มายมอสแช่แข็ง (Mos Frozen Food POS) - Database Schema & Stored Procedures
-- ==============================================================================

-- 1. PROFILES (ผู้ใช้งานและสิทธิ์ในระบบ)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('ADMIN', 'EMPLOYEE', 'CUSTOMER')) DEFAULT 'EMPLOYEE',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. CATEGORIES (หมวดหมู่สินค้า)
CREATE TABLE IF NOT EXISTS public.categories (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    description TEXT,
    icon TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. SUPPLIERS (ผู้จัดจำหน่าย/ซัพพลายเออร์)
CREATE TABLE IF NOT EXISTS public.suppliers (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    phone TEXT,
    contact_person TEXT,
    address TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. PRODUCTS (ข้อมูลสินค้า)
CREATE TABLE IF NOT EXISTS public.products (
    id TEXT PRIMARY KEY,
    sku TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    category_id TEXT REFERENCES public.categories(id) ON DELETE SET NULL,
    description TEXT,
    image TEXT,
    unit TEXT NOT NULL DEFAULT 'แพ็ก' CHECK (unit IN ('แพ็ก', 'ถุง', 'กล่อง', 'กิโลกรัม', 'ชิ้น')),
    cost_price NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    selling_price NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
    minimum_stock INTEGER NOT NULL DEFAULT 5 CHECK (minimum_stock >= 0),
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'out_of_stock')),
    mfg_date DATE,
    exp_date DATE,
    supplier_id TEXT REFERENCES public.suppliers(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. PRODUCT_BATCHES (จัดการ Lot/Batch สินค้าแช่แข็ง ตามหลัก FEFO)
CREATE TABLE IF NOT EXISTS public.product_batches (
    id TEXT PRIMARY KEY,
    product_id TEXT NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    batch_number TEXT NOT NULL,
    production_date DATE NOT NULL,
    expiration_date DATE NOT NULL,
    cost_price NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    initial_stock INTEGER NOT NULL DEFAULT 0 CHECK (initial_stock >= 0),
    current_stock INTEGER NOT NULL DEFAULT 0 CHECK (current_stock >= 0),
    supplier_id TEXT REFERENCES public.suppliers(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. CUSTOMERS (สมาชิกลูกค้า)
CREATE TABLE IF NOT EXISTS public.customers (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    phone TEXT,
    email TEXT,
    address TEXT,
    notes TEXT,
    total_spent NUMERIC(12, 2) DEFAULT 0.00,
    orders_count INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. ORDERS (คำสั่งซื้อและการขาย)
CREATE TABLE IF NOT EXISTS public.orders (
    id TEXT PRIMARY KEY,
    order_number TEXT UNIQUE NOT NULL,
    customer_id TEXT REFERENCES public.customers(id) ON DELETE SET NULL,
    customer_name TEXT DEFAULT 'ลูกค้าทั่วไป',
    seller_id TEXT,
    seller_name TEXT DEFAULT 'พนักงานขาย',
    subtotal NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    discount_type TEXT CHECK (discount_type IN ('NONE', 'PERCENT', 'FIXED')) DEFAULT 'NONE',
    discount_value NUMERIC(12, 2) DEFAULT 0.00,
    discount_amount NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    total NUMERIC(12, 2) NOT NULL DEFAULT 0.00 CHECK (total >= 0),
    total_cost NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    total_profit NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    payment_method TEXT NOT NULL CHECK (payment_method IN ('CASH', 'PROMPTPAY')),
    payment_status TEXT NOT NULL CHECK (payment_status IN ('PENDING', 'PAID', 'FAILED')) DEFAULT 'PAID',
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. ORDER_ITEMS (รายการสินค้าในออเดอร์ บันทึกต้นทุนคงที่ ณ เวลาขาย)
CREATE TABLE IF NOT EXISTS public.order_items (
    id TEXT PRIMARY KEY,
    order_id TEXT NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
    product_id TEXT NOT NULL REFERENCES public.products(id),
    product_name TEXT NOT NULL,
    batch_id TEXT REFERENCES public.product_batches(id) ON DELETE SET NULL,
    batch_number TEXT,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    unit TEXT NOT NULL,
    selling_price NUMERIC(12, 2) NOT NULL,
    cost_price NUMERIC(12, 2) NOT NULL,
    subtotal NUMERIC(12, 2) NOT NULL,
    profit NUMERIC(12, 2) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. PAYMENTS (บันทึกการชำระเงิน)
CREATE TABLE IF NOT EXISTS public.payments (
    id TEXT PRIMARY KEY,
    order_id TEXT NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
    amount NUMERIC(12, 2) NOT NULL,
    payment_method TEXT NOT NULL,
    payment_status TEXT NOT NULL,
    received_amount NUMERIC(12, 2) DEFAULT 0.00,
    change_amount NUMERIC(12, 2) DEFAULT 0.00,
    transaction_ref TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. INVENTORY_MOVEMENTS (ประวัติการเคลื่อนไหวสต็อก)
CREATE TABLE IF NOT EXISTS public.inventory_movements (
    id TEXT PRIMARY KEY,
    product_id TEXT NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    batch_id TEXT REFERENCES public.product_batches(id) ON DELETE SET NULL,
    quantity INTEGER NOT NULL, -- Positive for increase, Negative for decrease
    type TEXT NOT NULL CHECK (type IN ('STOCK_IN', 'STOCK_OUT', 'SALE', 'RETURN', 'ADJUSTMENT')),
    reason TEXT,
    user_id TEXT,
    user_name TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11. STORE_SETTINGS (การตั้งค่าร้านค้า)
CREATE TABLE IF NOT EXISTS public.store_settings (
    key TEXT PRIMARY KEY,
    value JSONB NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- INDEXES
CREATE INDEX IF NOT EXISTS idx_products_sku ON public.products(sku);
CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category_id);
CREATE INDEX IF NOT EXISTS idx_batches_product_exp ON public.product_batches(product_id, expiration_date);
CREATE INDEX IF NOT EXISTS idx_orders_order_number ON public.orders(order_number);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON public.orders(created_at);
CREATE INDEX IF NOT EXISTS idx_movements_product ON public.inventory_movements(product_id, created_at);

-- ROW LEVEL SECURITY (RLS)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory_movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.store_settings ENABLE ROW LEVEL SECURITY;

-- Basic Permissive Policies for Authenticated & Anon Staff
CREATE POLICY "Public Read Categories" ON public.categories FOR SELECT USING (true);
CREATE POLICY "Public Read Products" ON public.products FOR SELECT USING (true);
CREATE POLICY "Public Read Batches" ON public.product_batches FOR SELECT USING (true);
CREATE POLICY "Public Read Settings" ON public.store_settings FOR SELECT USING (true);
CREATE POLICY "Allow All Staff Operations" ON public.orders FOR ALL USING (true);
CREATE POLICY "Allow All Staff Items" ON public.order_items FOR ALL USING (true);
CREATE POLICY "Allow All Staff Payments" ON public.payments FOR ALL USING (true);
CREATE POLICY "Allow All Staff Movements" ON public.inventory_movements FOR ALL USING (true);
CREATE POLICY "Allow All Staff Customers" ON public.customers FOR ALL USING (true);
CREATE POLICY "Allow All Staff Suppliers" ON public.suppliers FOR ALL USING (true);
CREATE POLICY "Allow All Staff Products" ON public.products FOR ALL USING (true);
CREATE POLICY "Allow All Staff Batches" ON public.product_batches FOR ALL USING (true);
CREATE POLICY "Allow All Profiles" ON public.profiles FOR ALL USING (true);

-- ==============================================================================
-- ATOMIC CHECKOUT & FEFO FUNCTION (Stored Procedure)
-- ==============================================================================
CREATE OR REPLACE FUNCTION public.process_pos_checkout(payload JSONB)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_order_id TEXT;
    v_order_number TEXT;
    v_today_str TEXT;
    v_seq INT;
    v_item RECORD;
    v_batch RECORD;
    v_needed_qty INT;
    v_deduct_qty INT;
    v_current_product_stock INT;
    v_total_cost NUMERIC(12, 2) := 0.00;
    v_total_profit NUMERIC(12, 2) := 0.00;
    v_subtotal NUMERIC(12, 2);
    v_discount NUMERIC(12, 2);
    v_total NUMERIC(12, 2);
BEGIN
    v_subtotal := (payload->>'subtotal')::NUMERIC;
    v_discount := COALESCE((payload->>'discount_amount')::NUMERIC, 0.00);
    v_total := (payload->>'total')::NUMERIC;

    -- Validate Total
    IF v_total < 0 THEN
        RAISE EXCEPTION 'ยอดรวมคำสั่งซื้อต้องไม่ติดลบ';
    END IF;

    -- 1. Generate Order Number (ORD-YYYYMMDD-XXXX)
    v_today_str := TO_CHAR(NOW(), 'YYYYMMDD');
    SELECT COUNT(*) + 1 INTO v_seq FROM public.orders WHERE order_number LIKE 'ORD-' || v_today_str || '-%';
    v_order_number := 'ORD-' || v_today_str || '-' || LPAD(v_seq::TEXT, 4, '0');
    v_order_id := COALESCE(payload->>'order_id', 'ord_' || EXTRACT(EPOCH FROM NOW())::BIGINT || '_' || FLOOR(RANDOM()*1000)::INT);

    -- 2. Pre-check Stock for all items
    FOR v_item IN SELECT * FROM jsonb_to_recordset(payload->'items') AS x(
        product_id TEXT,
        quantity INT,
        selling_price NUMERIC,
        name TEXT,
        unit TEXT
    ) LOOP
        SELECT stock INTO v_current_product_stock FROM public.products WHERE id = v_item.product_id FOR UPDATE;
        IF v_current_product_stock IS NULL THEN
            RAISE EXCEPTION 'ไม่พบสินค้ารหัส % ในระบบ', v_item.product_id;
        END IF;
        IF v_current_product_stock < v_item.quantity THEN
            RAISE EXCEPTION 'สินค้า % สต็อกไม่เพียงพอ (คงเหลือ % ชิ้น, ต้องการ % ชิ้น)', v_item.name, v_current_product_stock, v_item.quantity;
        END IF;
    END LOOP;

    -- 3. Create Order Header
    INSERT INTO public.orders (
        id, order_number, customer_id, customer_name, seller_id, seller_name,
        subtotal, discount_type, discount_value, discount_amount, total, total_cost, total_profit,
        payment_method, payment_status, notes, created_at
    ) VALUES (
        v_order_id,
        v_order_number,
        payload->>'customer_id',
        COALESCE(payload->>'customer_name', 'ลูกค้าทั่วไป'),
        payload->>'seller_id',
        COALESCE(payload->>'seller_name', 'พนักงานขาย'),
        v_subtotal,
        COALESCE(payload->>'discount_type', 'NONE'),
        COALESCE((payload->>'discount_value')::NUMERIC, 0.00),
        v_discount,
        v_total,
        0.00, -- Will update after item calculation
        0.00,
        payload->>'payment_method',
        COALESCE(payload->>'payment_status', 'PAID'),
        payload->>'notes',
        NOW()
    );

    -- 4. Process Items with FEFO Batch Deduction
    FOR v_item IN SELECT * FROM jsonb_to_recordset(payload->'items') AS x(
        product_id TEXT,
        quantity INT,
        selling_price NUMERIC,
        cost_price NUMERIC,
        name TEXT,
        unit TEXT
    ) LOOP
        v_needed_qty := v_item.quantity;

        -- Check available batches sorted by expiration_date (FEFO)
        FOR v_batch IN 
            SELECT * FROM public.product_batches 
            WHERE product_id = v_item.product_id AND current_stock > 0 AND expiration_date >= CURRENT_DATE
            ORDER BY expiration_date ASC 
            FOR UPDATE
        LOOP
            IF v_needed_qty <= 0 THEN
                EXIT;
            END IF;

            v_deduct_qty := LEAST(v_batch.current_stock, v_needed_qty);

            -- Deduct from batch
            UPDATE public.product_batches
            SET current_stock = current_stock - v_deduct_qty
            WHERE id = v_batch.id;

            -- Create Order Item with specific batch cost
            INSERT INTO public.order_items (
                id, order_id, product_id, product_name, batch_id, batch_number,
                quantity, unit, selling_price, cost_price, subtotal, profit, created_at
            ) VALUES (
                'item_' || EXTRACT(EPOCH FROM NOW())::BIGINT || '_' || FLOOR(RANDOM()*10000)::INT,
                v_order_id,
                v_item.product_id,
                v_item.name,
                v_batch.id,
                v_batch.batch_number,
                v_deduct_qty,
                COALESCE(v_item.unit, 'แพ็ก'),
                v_item.selling_price,
                v_batch.cost_price,
                v_item.selling_price * v_deduct_qty,
                (v_item.selling_price - v_batch.cost_price) * v_deduct_qty,
                NOW()
            );

            v_total_cost := v_total_cost + (v_batch.cost_price * v_deduct_qty);
            v_total_profit := v_total_profit + ((v_item.selling_price - v_batch.cost_price) * v_deduct_qty);
            v_needed_qty := v_needed_qty - v_deduct_qty;

            -- Inventory Movement for batch
            INSERT INTO public.inventory_movements (
                id, product_id, batch_id, quantity, type, reason, user_id, user_name, created_at
            ) VALUES (
                'mov_' || EXTRACT(EPOCH FROM NOW())::BIGINT || '_' || FLOOR(RANDOM()*10000)::INT,
                v_item.product_id,
                v_batch.id,
                -v_deduct_qty,
                'SALE',
                'ขายหน้าร้าน ออเดอร์ ' || v_order_number || ' (Lot: ' || v_batch.batch_number || ')',
                payload->>'seller_id',
                COALESCE(payload->>'seller_name', 'พนักงานขาย'),
                NOW()
            );
        END LOOP;

        -- If remaining needed qty (e.g. products without batch records)
        IF v_needed_qty > 0 THEN
            INSERT INTO public.order_items (
                id, order_id, product_id, product_name, batch_id, batch_number,
                quantity, unit, selling_price, cost_price, subtotal, profit, created_at
            ) VALUES (
                'item_' || EXTRACT(EPOCH FROM NOW())::BIGINT || '_' || FLOOR(RANDOM()*10000)::INT,
                v_order_id,
                v_item.product_id,
                v_item.name,
                NULL,
                'GENERAL',
                v_needed_qty,
                COALESCE(v_item.unit, 'แพ็ก'),
                v_item.selling_price,
                COALESCE(v_item.cost_price, 0.00),
                v_item.selling_price * v_needed_qty,
                (v_item.selling_price - COALESCE(v_item.cost_price, 0.00)) * v_needed_qty,
                NOW()
            );

            v_total_cost := v_total_cost + (COALESCE(v_item.cost_price, 0.00) * v_needed_qty);
            v_total_profit := v_total_profit + ((v_item.selling_price - COALESCE(v_item.cost_price, 0.00)) * v_needed_qty);

            INSERT INTO public.inventory_movements (
                id, product_id, batch_id, quantity, type, reason, user_id, user_name, created_at
            ) VALUES (
                'mov_' || EXTRACT(EPOCH FROM NOW())::BIGINT || '_' || FLOOR(RANDOM()*10000)::INT,
                v_item.product_id,
                NULL,
                -v_needed_qty,
                'SALE',
                'ขายหน้าร้าน ออเดอร์ ' || v_order_number,
                payload->>'seller_id',
                COALESCE(payload->>'seller_name', 'พนักงานขาย'),
                NOW()
            );
        END IF;

        -- Update overall Product Stock
        UPDATE public.products
        SET stock = stock - v_item.quantity,
            status = CASE WHEN stock - v_item.quantity = 0 THEN 'out_of_stock' ELSE status END,
            updated_at = NOW()
        WHERE id = v_item.product_id;
    END LOOP;

    -- Update Order with accurate total cost and profit
    UPDATE public.orders
    SET total_cost = v_total_cost,
        total_profit = v_total_profit - v_discount
    WHERE id = v_order_id;

    -- 5. Record Payment
    INSERT INTO public.payments (
        id, order_id, amount, payment_method, payment_status,
        received_amount, change_amount, transaction_ref, created_at
    ) VALUES (
        'pay_' || EXTRACT(EPOCH FROM NOW())::BIGINT || '_' || FLOOR(RANDOM()*1000)::INT,
        v_order_id,
        v_total,
        payload->>'payment_method',
        COALESCE(payload->>'payment_status', 'PAID'),
        COALESCE((payload->>'received_amount')::NUMERIC, v_total),
        COALESCE((payload->>'change_amount')::NUMERIC, 0.00),
        payload->>'transaction_ref',
        NOW()
    );

    -- 6. Update Customer Statistics if customer_id provided
    IF payload->>'customer_id' IS NOT NULL AND payload->>'customer_id' <> '' THEN
        UPDATE public.customers
        SET total_spent = total_spent + v_total,
            orders_count = orders_count + 1
        WHERE id = payload->>'customer_id';
    END IF;

    RETURN jsonb_build_object(
        'success', true,
        'order_id', v_order_id,
        'order_number', v_order_number,
        'total', v_total,
        'profit', v_total_profit - v_discount
    );
END;
$$;
