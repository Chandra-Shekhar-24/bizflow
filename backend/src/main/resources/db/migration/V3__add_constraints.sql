-- V3: Database-level CHECK constraints for business rules.
-- Idempotent: wrapped in DO blocks to avoid errors if constraint exists.

DO $$ BEGIN
    ALTER TABLE products ADD CONSTRAINT chk_products_price CHECK (unit_price >= 0);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    ALTER TABLE products ADD CONSTRAINT chk_products_stock CHECK (stock_quantity >= 0);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    ALTER TABLE products ADD CONSTRAINT chk_products_reorder CHECK (reorder_level >= 0);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    ALTER TABLE sales ADD CONSTRAINT chk_sales_qty CHECK (quantity > 0);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    ALTER TABLE sales ADD CONSTRAINT chk_sales_total CHECK (total_amount >= 0);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    ALTER TABLE expenses ADD CONSTRAINT chk_expenses_amount CHECK (amount > 0);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;