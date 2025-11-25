-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Companies table for brand dashboard
CREATE TABLE companies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    contact_email VARCHAR(255) NOT NULL,
    subscription_tier VARCHAR(50) DEFAULT 'basic' CHECK (subscription_tier IN ('basic', 'pro', 'enterprise')),
    subscription_status VARCHAR(50) DEFAULT 'inactive' CHECK (subscription_status IN ('active', 'inactive', 'trial')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Brands table
CREATE TABLE brands (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL UNIQUE,
    is_cruelty_free BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Products table
CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID REFERENCES companies(id),
    brand_id UUID REFERENCES brands(id) NOT NULL,
    name VARCHAR(255) NOT NULL,
    coverage VARCHAR(50) CHECK (coverage IN ('sheer', 'medium', 'full')),
    finish VARCHAR(50) CHECK (finish IN ('dewy', 'natural', 'matte')),
    skin_type VARCHAR(50) CHECK (skin_type IN ('oily', 'dry', 'combination', 'normal')),
    key_priorities TEXT[] DEFAULT '{}',
    affiliate_link TEXT,
    review_rating DECIMAL(2,1) DEFAULT 0.0,
    review_count INTEGER DEFAULT 0,
    placement_boost INTEGER DEFAULT 0,
    is_featured BOOLEAN DEFAULT false,
    is_verified BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Shades table
CREATE TABLE shades (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID REFERENCES products(id) NOT NULL,
    name VARCHAR(100) NOT NULL,
    hex_value VARCHAR(7),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Shade matches table (the secret sauce)
CREATE TABLE shade_matches (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    source_shade_id UUID REFERENCES shades(id) NOT NULL,
    target_shade_id UUID REFERENCES shades(id) NOT NULL,
    target_product_id UUID REFERENCES products(id) NOT NULL,
    match_confidence VARCHAR(20) DEFAULT 'medium' CHECK (match_confidence IN ('high', 'medium', 'low')),
    added_by UUID REFERENCES companies(id),
    verification_status VARCHAR(20) DEFAULT 'pending' CHECK (verification_status IN ('pending', 'approved', 'rejected')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(source_shade_id, target_shade_id)
);

-- Sample data
INSERT INTO brands (id, name, is_cruelty_free) VALUES 
    (uuid_generate_v4(), 'Fenty Beauty', true),
    (uuid_generate_v4(), 'L''Oréal', false),
    (uuid_generate_v4(), 'Estée Lauder', false),
    (uuid_generate_v4(), 'NARS', false),
    (uuid_generate_v4(), 'Ilia', true);

-- Create indexes for performance
CREATE INDEX idx_products_coverage ON products(coverage);
CREATE INDEX idx_products_finish ON products(finish);
CREATE INDEX idx_products_skin_type ON products(skin_type);
CREATE INDEX idx_products_key_priorities ON products USING GIN(key_priorities);
CREATE INDEX idx_shades_product_id ON shades(product_id);
CREATE INDEX idx_shade_matches_source ON shade_matches(source_shade_id);
CREATE INDEX idx_shade_matches_target ON shade_matches(target_shade_id);