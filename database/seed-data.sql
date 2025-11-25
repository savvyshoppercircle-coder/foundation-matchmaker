-- Sample data for Foundation Matchmaker

-- Insert sample brands
INSERT INTO brands (id, name, is_cruelty_free, description, website_url) VALUES
('b1f7a4c8-9d3e-4a6b-8c5d-6e7f8a9b0c1d', 'Fenty Beauty', true, 'Beauty for all', 'https://fentybeauty.com'),
('c2e8b5d9-0f4a-5b7c-9d6e-7f8a9b0c1d2e', 'L''Oréal', false, 'Because you''re worth it', 'https://loreal.com'),
('d3f9c6e0-1g5b-6c8d-0e7f-8a9b0c1d2e3f', 'Estée Lauder', false, 'Modern luxury', 'https://esteelauder.com'),
('e4g0d7f1-2h6c-7d9e-1f8a-9b0c1d2e3f4g', 'NARS', false, 'Daring. Uninhibited. Modern.', 'https://nars.com'),
('f5h1e8g2-3i7d-8e0f-2g9b-0c1d2e3f4g5h', 'Ilia', true, 'Clean, skin-improving makeup', 'https://iliabeauty.com'),
('g6i2f9h3-4j8e-9f1g-3h0c-1d2e3f4g5h6i', 'Rare Beauty', true, 'Breaking down unrealistic standards of perfection', 'https://rarebeauty.com');

-- Insert sample companies
INSERT INTO companies (id, name, contact_email, website_url, subscription_tier, subscription_status) VALUES
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'Fenty Corp', 'brand@fentybeauty.com', 'https://fentybeauty.com', 'enterprise', 'active'),
('b2c3d4e5-f6g7-8901-bcde-f23456789012', 'L''Oréal Group', 'contact@loreal.com', 'https://loreal.com', 'pro', 'active');

-- Insert sample products
INSERT INTO products (id, company_id, brand_id, name, coverage, finish, skin_type, key_priorities, affiliate_link, review_rating, review_count, is_verified) VALUES
-- Fenty Products
('p1a2b3c4-d5e6-7890-f1g2-h3i4j5k6l7m8', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'b1f7a4c8-9d3e-4a6b-8c5d-6e7f8a9b0c1d', 
 'Pro Filt''r Soft Matte Longwear Foundation', 'full', 'matte', 'oily', '{"transfer-resistant"}',
 'https://sephora.com/fenty-pro-filtr', 4.5, 12500, true),

('p2b3c4d5-e6f7-8901-g2h3-i4j5k6l7m8n9', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'b1f7a4c8-9d3e-4a6b-8c5d-6e7f8a9b0c1d',
 'Eaze Drop''lit Skin Tint', 'sheer', 'natural', 'combination', '{}',
 'https://sephora.com/fenty-eaze-drop', 4.3, 8900, true),

-- L''Oréal Products
('p3c4d5e6-f7g8-9012-h3i4-j5k6l7m8n9o0', 'b2c3d4e5-f6g7-8901-bcde-f23456789012', 'c2e8b5d9-0f4a-5b7c-9d6e-7f8a9b0c1d2e',
 'True Match Super-Blendable Foundation', 'medium', 'natural', 'combination', '{"spf"}',
 'https://ulta.com/loreal-true-match', 4.2, 15600, true),

('p4d5e6f7-g8h9-0123-i4j5-k6l7m8n9o0p1', 'b2c3d4e5-f6g7-8901-bcde-f23456789012', 'c2e8b5d9-0f4a-5b7c-9d6e-7f8a9b0c1d2e',
 'Infallible Fresh Wear Foundation', 'full', 'matte', 'oily', '{"transfer-resistant", "spf"}',
 'https://ulta.com/loreal-infallible', 4.4, 11200, true),

-- Ilia Products
('p5e6f7g8-h9i0-1234-j5k6-l7m8n9o0p1q2', NULL, 'f5h1e8g2-3i7d-8e0f-2g9b-0c1d2e3f4g5h',
 'Super Serum Skin Tint', 'sheer', 'dewy', 'dry', '{"cruelty-free", "spf"}',
 'https://sephora.com/ilia-super-serum', 4.6, 7800, true);

-- Insert sample shades
INSERT INTO shades (id, product_id, name, hex_value, undertone, intensity) VALUES
-- Fenty Pro Filt'r Shades
('s1a2b3c4-d5e6-7890-f1g2-h3i4j5k6l7m8', 'p1a2b3c4-d5e6-7890-f1g2-h3i4j5k6l7m8', '100', '#F5E6D3', 'cool', 'light'),
('s2b3c4d5-e6f7-8901-g2h3-i4j5k6l7m8n9', 'p1a2b3c4-d5e6-7890-f1g2-h3i4j5k6l7m8', '110', '#F0D9C0', 'neutral', 'light'),
('s3c4d5e6-f7g8-9012-h3i4-j5k6l7m8n9o0', 'p1a2b3c4-d5e6-7890-f1g2-h3i4j5k6l7m8', '120', '#E8C9A8', 'warm', 'light'),
('s4d5e6f7-g8h9-0123-i4j5-k6l7m8n9o0p1', 'p1a2b3c4-d5e6-7890-f1g2-h3i4j5k6l7m8', '130', '#DFB892', 'neutral', 'light-medium'),
('s5e6f7g8-h9i0-1234-j5k6-l7m8n9o0p1q2', 'p1a2b3c4-d5e6-7890-f1g2-h3i4j5k6l7m8', '140', '#D6A87C', 'warm', 'light-medium'),
('s6f7g8h9-i0j1-2345-k6l7-m8n9o0p1q2r3', 'p1a2b3c4-d5e6-7890-f1g2-h3i4j5k6l7m8', '150', '#CD9866', 'neutral', 'medium'),
('s7g8h9i0-j1k2-3456-l7m8-n9o0p1q2r3s4', 'p1a2b3c4-d5e6-7890-f1g2-h3i4j5k6l7m8', '160', '#C48850', 'warm', 'medium'),
('s8h9i0j1-k2l3-4567-m8n9-o0p1q2r3s4t5', 'p1a2b3c4-d5e6-7890-f1g2-h3i4j5k6l7m8', '170', '#BB783A', 'neutral', 'medium-deep'),
('s9i0j1k2-l3m4-5678-n9o0-p1q2r3s4t5u6', 'p1a2b3c4-d5e6-7890-f1g2-h3i4j5k6l7m8', '180', '#B26824', 'warm', 'medium-deep'),
('s0j1k2l3-m4n5-6789-o0p1-q2r3s4t5u6v7', 'p1a2b3c4-d5e6-7890-f1g2-h3i4j5k6l7m8', '190', '#A9580E', 'neutral', 'deep'),

-- L''Oreal True Match Shades
('s1k2l3m4-n5o6-7890-p1q2-r3s4t5u6v7w8', 'p3c4d5e6-f7g8-9012-h3i4-j5k6l7m8n9o0', 'N1', '#F3E5D9', 'neutral', 'light'),
('s2l3m4n5-o6p7-8901-q2r3-s4t5u6v7w8x9', 'p3c4d5e6-f7g8-9012-h3i4-j5k6l7m8n9o0', 'W2', '#F0D9C5', 'warm', 'light'),
('s3m4n5o6-p7q8-9012-r3s4-t5u6v7w8x9y0', 'p3c4d5e6-f7g8-9012-h3i4-j5k6l7m8n9o0', 'C3', '#E8CCB8', 'cool', 'light-medium');

-- Insert sample shade matches
INSERT INTO shade_matches (source_shade_id, target_shade_id, target_product_id, match_confidence, verification_status) VALUES
-- Fenty 130 matches
('s4d5e6f7-g8h9-0123-i4j5-k6l7m8n9o0p1', 's3m4n5o6-p7q8-9012-r3s4-t5u6v7w8x9y0', 'p3c4d5e6-f7g8-9012-h3i4-j5k6l7m8n9o0', 'high', 'approved');

-- Insert sample analytics
INSERT INTO analytics (product_id, event_type, event_data) VALUES
('p1a2b3c4-d5e6-7890-f1g2-h3i4j5k6l7m8', 'product_click', '{"source": "match_tool", "user_agent": "Mozilla/5.0..."}'),
('p1a2b3c4-d5e6-7890-f1g2-h3i4j5k6l7m8', 'conversion', '{"revenue": 38.00, "affiliate_network": "shareasale"}');