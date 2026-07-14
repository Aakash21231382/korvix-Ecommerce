-- ─────────────────────────────────────────────────────────────────────
-- Create Admin Account
-- Email:    aakashiimt537@gmail.com
-- Password: Aakash@030405
-- Run this in MySQL Workbench after running master_schema.sql
-- ─────────────────────────────────────────────────────────────────────

USE ecommerce;

-- First make sure 'seller' is in the ENUM (run alter_add_seller_role.sql if not done)
ALTER TABLE users MODIFY COLUMN role ENUM('user','seller','admin') NOT NULL DEFAULT 'user';

-- Insert admin user (delete existing if same email)
DELETE FROM users WHERE email = 'aakashiimt537@gmail.com';

INSERT INTO users (name, email, phone, password, role, is_verified, is_active)
VALUES (
  'Aakash Admin',
  'aakashiimt537@gmail.com',
  '9999999999',
  '$2b$12$qxKu47ycGGUpnbK5VUDU1..lmF9udvO594kOOScYocJy2gTQ3qyt.',
  'admin',
  TRUE,
  TRUE
);

-- Verify
SELECT id, name, email, role, is_verified, is_active FROM users WHERE email = 'aakashiimt537@gmail.com';
