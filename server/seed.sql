
-- =========================================
-- ShopEasy Seed Data
-- Initial Categories and Sample Products
-- =========================================

PRAGMA foreign_keys = ON;

BEGIN TRANSACTION;

-- Insert Categories
INSERT OR IGNORE INTO categories (name) VALUES
('Mobiles'),
('Laptops'),
('Headphones'),
('Smart Watches'),
('Footwear'),
('Electronics'),
('Accessories');

COMMIT;
