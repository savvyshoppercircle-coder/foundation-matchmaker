const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

// Sample data for seeding
const sampleBrands = [
  { name: 'Fenty Beauty', is_cruelty_free: true },
  { name: 'L\'Oréal', is_cruelty_free: false },
  { name: 'Estée Lauder', is_cruelty_free: false },
  { name: 'NARS', is_cruelty_free: false },
  { name: 'Ilia', is_cruelty_free: true },
  { name: 'Rare Beauty', is_cruelty_free: true },
  { name: 'Huda Beauty', is_cruelty_free: true }
];

const sampleProducts = [
  {
    name: 'Pro Filt\'r Soft Matte Longwear Foundation',
    brand: 'Fenty Beauty',
    coverage: 'full',
    finish: 'matte',
    skin_type: 'oily',
    key_priorities: ['transfer-resistant'],
    review_rating: 4.5,
    review_count: 12500
  },
  {
    name: 'True Match Super-Blendable Foundation',
    brand: 'L\'Oréal',
    coverage: 'medium',
    finish: 'natural',
    skin_type: 'combination',
    key_priorities: ['spf'],
    review_rating: 4.3,
    review_count: 8900
  },
  // Add more sample products...
];

async function seedDatabase() {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    console.log('🌱 Seeding database...');

    // Insert brands
    console.log('Adding brands...');
    for (const brand of sampleBrands) {
      await client.query(
        'INSERT INTO brands (name, is_cruelty_free) VALUES ($1, $2) ON CONFLICT (name) DO NOTHING',
        [brand.name, brand.is_cruelty_free]
      );
    }

    // Insert products
    console.log('Adding products...');
    for (const product of sampleProducts) {
      // Get brand ID
      const brandResult = await client.query(
        'SELECT id FROM brands WHERE name = $1',
        [product.brand]
      );

      if (brandResult.rows.length > 0) {
        await client.query(
          `INSERT INTO products (
            brand_id, name, coverage, finish, skin_type, key_priorities,
            affiliate_link, review_rating, review_count, is_verified
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, true)`,
          [
            brandResult.rows[0].id,
            product.name,
            product.coverage,
            product.finish,
            product.skin_type,
            product.key_priorities,
            `https://example.com/${product.brand.toLowerCase().replace(/\s+/g, '-')}/${product.name.toLowerCase().replace(/\s+/g, '-')}`,
            product.review_rating,
            product.review_count
          ]
        );
      }
    }

    await client.query('COMMIT');
    console.log('✅ Database seeded successfully!');

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Seeding failed:', error);
    throw error;
  } finally {
    client.release();
  }
}

// Run if called directly
if (require.main === module) {
  seedDatabase()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}

module.exports = seedDatabase;