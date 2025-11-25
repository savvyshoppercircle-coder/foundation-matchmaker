-- Add affiliate tracking columns to products table
ALTER TABLE products 
ADD COLUMN IF NOT EXISTS affiliate_network VARCHAR(50),
ADD COLUMN IF NOT EXISTS affiliate_id VARCHAR(100),
ADD COLUMN IF NOT EXISTS base_product_url TEXT,
ADD COLUMN IF NOT EXISTS commission_rate DECIMAL(5,2) DEFAULT 0.0;

-- Create affiliate networks table
CREATE TABLE IF NOT EXISTS affiliate_networks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL UNIQUE,
    base_url TEXT,
    commission_range VARCHAR(50),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create affiliate performance tracking
CREATE TABLE IF NOT EXISTS affiliate_performance (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID REFERENCES products(id),
    affiliate_network VARCHAR(50),
    clicks INTEGER DEFAULT 0,
    conversions INTEGER DEFAULT 0,
    revenue DECIMAL(10,2) DEFAULT 0.0,
    date DATE DEFAULT CURRENT_DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Insert common affiliate networks
INSERT INTO affiliate_networks (name, base_url, commission_range) VALUES
('Amazon Associates', 'https://amazon.com', '1-10%'),
('ShareASale', 'https://shareasale.com', '5-15%'),
('Rakuten', 'https://rakuten.com', '5-12%'),
('Skimlinks', 'https://skimlinks.com', 'Variable'),
('Impact Radius', 'https://impact.com', '5-20%'),
('Commission Junction', 'https://cj.com', '5-15%')
ON CONFLICT (name) DO NOTHING;

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_products_affiliate_network ON products(affiliate_network);
CREATE INDEX IF NOT EXISTS idx_affiliate_performance_date ON affiliate_performance(date);
CREATE INDEX IF NOT EXISTS idx_affiliate_performance_product ON affiliate_performance(product_id);