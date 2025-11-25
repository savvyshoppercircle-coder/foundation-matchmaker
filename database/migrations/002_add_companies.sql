-- Migration: Add companies and brand relationships
-- This migration enhances the schema with company management features

-- Add company relationship to existing products (if not already there)
ALTER TABLE products 
ADD COLUMN IF NOT EXISTS company_id UUID REFERENCES companies(id) ON DELETE SET NULL;

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_products_company_id ON products(company_id);
CREATE INDEX IF NOT EXISTS idx_shade_matches_added_by ON shade_matches(added_by);

-- Add analytics table indexes
CREATE INDEX IF NOT EXISTS idx_analytics_product_event ON analytics(product_id, event_type);
CREATE INDEX IF NOT EXISTS idx_analytics_timestamp ON analytics(created_at DESC);

-- Add function to get company statistics
CREATE OR REPLACE FUNCTION get_company_stats(company_uuid UUID)
RETURNS TABLE(
  total_products BIGINT,
  verified_products BIGINT,
  avg_rating DECIMAL,
  total_reviews BIGINT,
  total_matches BIGINT
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    COUNT(p.id) as total_products,
    COUNT(CASE WHEN p.is_verified THEN 1 END) as verified_products,
    ROUND(AVG(p.review_rating)::numeric, 2) as avg_rating,
    COALESCE(SUM(p.review_count), 0) as total_reviews,
    COUNT(sm.id) as total_matches
  FROM companies c
  LEFT JOIN products p ON c.id = p.company_id
  LEFT JOIN shade_matches sm ON c.id = sm.added_by
  WHERE c.id = company_uuid
  GROUP BY c.id;
END;
$$ LANGUAGE plpgsql;

-- Add view for brand performance
CREATE OR REPLACE VIEW brand_performance AS
SELECT 
  b.id as brand_id,
  b.name as brand_name,
  b.is_cruelty_free,
  COUNT(p.id) as product_count,
  ROUND(AVG(p.review_rating)::numeric, 2) as avg_rating,
  SUM(p.review_count) as total_reviews,
  COUNT(DISTINCT p.company_id) as partner_companies
FROM brands b
LEFT JOIN products p ON b.id = p.brand_id
WHERE p.is_verified = true
GROUP BY b.id, b.name, b.is_cruelty_free
ORDER BY total_reviews DESC NULLS LAST;

-- Add view for subscription analytics
CREATE OR REPLACE VIEW subscription_analytics AS
SELECT 
  c.subscription_tier,
  COUNT(c.id) as company_count,
  COUNT(p.id) as product_count,
  ROUND(AVG(p.review_rating)::numeric, 2) as avg_product_rating,
  SUM(p.review_count) as total_reviews
FROM companies c
LEFT JOIN products p ON c.id = p.company_id
WHERE p.is_verified = true
GROUP BY c.subscription_tier
ORDER BY 
  CASE c.subscription_tier
    WHEN 'enterprise' THEN 3
    WHEN 'pro' THEN 2
    WHEN 'basic' THEN 1
  END DESC;

-- Update the updated_at function to handle all tables
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply trigger to companies table if not exists
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_companies_updated_at') THEN
    CREATE TRIGGER update_companies_updated_at 
      BEFORE UPDATE ON companies
      FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
  END IF;
END $$;