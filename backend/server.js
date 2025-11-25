require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { Pool } = require('pg');

const app = express();
const port = process.env.PORT || 3001;

// Render-specific: Trust proxy for rate limiting
app.set('trust proxy', 1);

// Enhanced CORS for production
app.use(cors({
  origin: [
    process.env.FRONTEND_URL,
    'https://your-app.netlify.app', // Your Netlify domain
    'http://localhost:3000'
  ].filter(Boolean),
  credentials: true
}));

// Database connection
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

// Security middleware
app.use(helmet());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use(limiter);

// Body parsing middleware
app.use(express.json());

// Health check endpoint for UptimeRobot
app.get('/health', async (req, res) => {
  try {
    // Test database connection
    await pool.query('SELECT 1');
    res.status(200).json({ 
      status: 'OK', 
      timestamp: new Date().toISOString(),
      database: 'connected'
    });
  } catch (error) {
    res.status(500).json({ 
      status: 'ERROR', 
      timestamp: new Date().toISOString(),
      database: 'disconnected',
      error: error.message 
    });
  }
});

// Match foundation endpoint
app.post('/api/match', async (req, res) => {
  try {
    const userData = req.body;
    
    let matches = [];

    if (userData.matchType === 'existing-shade' && userData.shadeBrand && userData.shadeName) {
      // Find matches based on existing shade
      matches = await findMatchesByExistingShade(userData);
    } else {
      // Find matches from scratch
      matches = await findMatchesFromScratch(userData);
    }

    // Apply tier-based boosts
    matches = await applyTierBoosts(matches);

    // Sort by match score
    matches.sort((a, b) => b.matchScore - a.matchScore);

    res.json({ matches: matches.slice(0, 10) }); // Return top 10 matches

  } catch (error) {
    console.error('Match error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Brand dashboard endpoints
app.get('/api/brand/products', async (req, res) => {
  try {
    const brandId = req.query.brandId;
    const result = await pool.query(
      'SELECT * FROM products WHERE company_id = $1 ORDER BY created_at DESC',
      [brandId]
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/brand/products', async (req, res) => {
  try {
    const { company_id, name, coverage, finish, skin_type, key_priorities, brand_id } = req.body;
    
    const result = await pool.query(
      `INSERT INTO products 
       (company_id, name, coverage, finish, skin_type, key_priorities, brand_id, is_verified) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, false) 
       RETURNING *`,
      [company_id, name, coverage, finish, skin_type, key_priorities, brand_id]
    );

    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Matching algorithms (keep your existing functions here)
async function findMatchesFromScratch(userData) {
  const { coverage, finish, skinType, priorities } = userData;
  
  let query = `
    SELECT 
      p.*,
      b.name as brand_name,
      array_to_string(p.key_priorities, ', ') as priorities_list,
      (
        CASE 
          WHEN p.coverage = $1 THEN 25
          WHEN p.coverage IN ('medium', 'sheer') AND $1 = 'medium' THEN 20
          WHEN p.coverage IN ('medium', 'full') AND $1 = 'medium' THEN 20
          ELSE 0
        END +
        CASE WHEN p.finish = $2 THEN 25 ELSE 0 END +
        CASE WHEN p.skin_type = $3 THEN 25 ELSE 0 END +
        CASE 
          WHEN $4::text[] IS NOT NULL AND p.key_priorities && $4 THEN 
            (array_length($4, 1) * 25) / GREATEST(array_length(p.key_priorities, 1), 1)
          ELSE 0
        END
      ) as base_score
    FROM products p
    JOIN brands b ON p.brand_id = b.id
    WHERE p.is_verified = true
    ORDER BY base_score DESC
    LIMIT 20
  `;

  const result = await pool.query(query, [coverage, finish, skinType, priorities]);
  
  return result.rows.map(row => ({
    id: row.id,
    name: row.name,
    brand: row.brand_name,
    coverage: row.coverage,
    finish: row.finish,
    skinType: row.skin_type,
    priorities: row.key_priorities,
    affiliateLink: row.affiliate_link,
    rating: row.review_rating,
    reviewCount: row.review_count,
    recommendedShade: 'Check shade finder', // Default for from-scratch
    matchScore: Math.min(Math.round(row.base_score), 98) // Cap at 98% for base
  }));
}

async function findMatchesByExistingShade(userData) {
  const { shadeBrand, shadeName, coverage, finish, skinType, priorities } = userData;
  
  // First, find matching shades
  const shadeQuery = `
    SELECT sm.target_product_id, sm.target_shade_id, sm.match_confidence,
           s.name as shade_name, p.*, b.name as brand_name
    FROM shade_matches sm
    JOIN shades s ON sm.source_shade_id = s.id
    JOIN products p ON sm.target_product_id = p.id
    JOIN brands b ON p.brand_id = b.id
    WHERE s.name ILIKE $1 AND p.is_verified = true
  `;

  const shadeResult = await pool.query(shadeQuery, [`%${shadeName}%`]);
  
  return shadeResult.rows.map(row => {
    let score = 60; // Base score for shade match
    
    // Add confidence bonus
    if (row.match_confidence === 'high') score += 20;
    else if (row.match_confidence === 'medium') score += 10;
    
    // Add preference matches
    if (row.coverage === coverage) score += 10;
    if (row.finish === finish) score += 5;
    if (row.skin_type === skinType) score += 5;

    return {
      id: row.id,
      name: row.name,
      brand: row.brand_name,
      coverage: row.coverage,
      finish: row.finish,
      skinType: row.skin_type,
      priorities: row.key_priorities,
      affiliateLink: row.affiliate_link,
      rating: row.review_rating,
      reviewCount: row.review_count,
      recommendedShade: row.shade_name,
      matchScore: Math.min(score, 98)
    };
  });
}

async function applyTierBoosts(matches) {
  for (let match of matches) {
    const tierResult = await pool.query(
      `SELECT c.subscription_tier, p.placement_boost 
       FROM products p 
       JOIN companies c ON p.company_id = c.id 
       WHERE p.id = $1`,
      [match.id]
    );

    if (tierResult.rows.length > 0) {
      const { subscription_tier, placement_boost } = tierResult.rows[0];
      if (subscription_tier !== 'basic' && placement_boost) {
        match.matchScore = Math.min(match.matchScore + placement_boost, 100);
        match.isFeatured = true;
      }
    }
  }
  
  return matches;
}

app.listen(port, '0.0.0.0', () => { // Listen on all interfaces for Render
  console.log(`Foundation Matchmaker API running on port ${port}`);
});