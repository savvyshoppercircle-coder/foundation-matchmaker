-- Initial database schema

-- Enable extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- Companies table
CREATE TABLE companies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    contact_email VARCHAR(255) NOT NULL,
    website_url VARCHAR(255),
    subscription_tier VARCHAR(50) DEFAULT 'basic' 
        CHECK (subscription_tier IN ('basic', 'pro', 'enterprise')),
    subscription_status VARCHAR(50) DEFAULT 'inactive' 
        CHECK (subscription_status IN ('active', 'inactive', 'trial')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Brands table
CREATE TABLE brands (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL UNIQUE,
    description TEXT,
    is_cruelty_free BOOLEAN DEFAULT false,
    website_url VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Products table
CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID REFERENCES companies(id) ON DELETE SET NULL,
    brand_id UUID REFERENCES brands(id) NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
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
    product_id UUID REFERENCES products(id) ON DELETE CASCADE NOT NULL,
    name VARCHAR(100) NOT NULL,
    hex_value VARCHAR(7),
    undertone VARCHAR(50),
    intensity VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Shade matches table
CREATE TABLE shade_matches (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    source_shade_id UUID REFERENCES shades(id) NOT NULL,
    target_shade_id UUID REFERENCES shades(id) NOT NULL,
    target_product_id UUID REFERENCES products(id) NOT NULL,
    match_confidence VARCHAR(20) DEFAULT 'medium' 
        CHECK (match_confidence IN ('high', 'medium', 'low')),
    added_by UUID REFERENCES companies(id),
    verification_status VARCHAR(20) DEFAULT 'pending' 
        CHECK (verification_status IN ('pending', 'approved', 'rejected')),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(source_shade_id, target_shade_id)
);

-- Analytics table
CREATE TABLE analytics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID REFERENCES products(id),
    event_type VARCHAR(50) NOT NULL,
    event_data JSONB,
    user_agent TEXT,
    ip_address INET,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for performance
CREATE INDEX idx_products_coverage ON products(coverage);
CREATE INDEX idx_products_finish ON products(finish);
CREATE INDEX idx_products_skin_type ON products(skin_type);
CREATE INDEX idx_products_key_priorities ON products USING GIN(key_priorities);
CREATE INDEX idx_products_verified ON products(is_verified) WHERE is_verified = true;
CREATE INDEX idx_products_rating ON products(review_rating DESC, review_count DESC);

CREATE INDEX idx_shades_product_id ON shades(product_id);
CREATE INDEX idx_shades_name ON shades(name);
CREATE INDEX idx_shades_hex ON shades(hex_value);

CREATE INDEX idx_shade_matches_source ON shade_matches(source_shade_id);
CREATE INDEX idx_shade_matches_target ON shade_matches(target_shade_id);
CREATE INDEX idx_shade_matches_confidence ON shade_matches(match_confidence);

CREATE INDEX idx_analytics_product_id ON analytics(product_id);
CREATE INDEX idx_analytics_event_type ON analytics(event_type);
CREATE INDEX idx_analytics_created_at ON analytics(created_at);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply triggers
CREATE TRIGGER update_companies_updated_at BEFORE UPDATE ON companies
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON products
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();