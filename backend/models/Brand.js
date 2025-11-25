const db = require('./database');

class Brand {
  // Find brand by ID
  async findById(id) {
    const query = 'SELECT * FROM brands WHERE id = $1';
    const result = await db.query(query, [id]);
    return result.rows[0];
  }

  // Find brand by name
  async findByName(name) {
    const query = 'SELECT * FROM brands WHERE name = $1';
    const result = await db.query(query, [name]);
    return result.rows[0];
  }

  // Find all brands with optional filtering
  async findAll(options = {}) {
    const { 
      crueltyFree = false, 
      limit = 50, 
      offset = 0,
      search = '' 
    } = options;

    let query = 'SELECT * FROM brands WHERE 1=1';
    const values = [];
    let paramCount = 0;

    if (crueltyFree) {
      paramCount++;
      query += ` AND is_cruelty_free = $${paramCount}`;
      values.push(true);
    }

    if (search) {
      paramCount++;
      query += ` AND name ILIKE $${paramCount}`;
      values.push(`%${search}%`);
    }

    query += ` ORDER BY name LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}`;
    values.push(limit, offset);

    const result = await db.query(query, values);
    return result.rows;
  }

  // Create new brand
  async create(brandData) {
    const { name, description, is_cruelty_free, website_url } = brandData;

    const query = `
      INSERT INTO brands (name, description, is_cruelty_free, website_url)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `;

    const values = [name, description, is_cruelty_free || false, website_url];
    const result = await db.query(query, values);
    return result.rows[0];
  }

  // Update brand
  async update(id, updateData) {
    const allowedFields = ['name', 'description', 'is_cruelty_free', 'website_url'];
    const setClause = [];
    const values = [];
    let paramCount = 0;

    Object.keys(updateData).forEach(field => {
      if (allowedFields.includes(field)) {
        paramCount++;
        setClause.push(`${field} = $${paramCount}`);
        values.push(updateData[field]);
      }
    });

    if (setClause.length === 0) {
      throw new Error('No valid fields to update');
    }

    paramCount++;
    values.push(id);

    const query = `
      UPDATE brands 
      SET ${setClause.join(', ')}
      WHERE id = $${paramCount}
      RETURNING *
    `;

    const result = await db.query(query, values);
    return result.rows[0];
  }

  // Get popular brands (based on product count and reviews)
  async getPopularBrands(limit = 10) {
    const query = `
      SELECT 
        b.*,
        COUNT(p.id) as product_count,
        AVG(p.review_rating) as avg_rating,
        SUM(p.review_count) as total_reviews
      FROM brands b
      LEFT JOIN products p ON b.id = p.brand_id
      WHERE p.is_verified = true
      GROUP BY b.id
      ORDER BY total_reviews DESC NULLS LAST, product_count DESC
      LIMIT $1
    `;

    const result = await db.query(query, [limit]);
    return result.rows;
  }

  // Search brands by name
  async searchByName(searchTerm, limit = 10) {
    const query = `
      SELECT * FROM brands 
      WHERE name ILIKE $1 
      ORDER BY name
      LIMIT $2
    `;

    const result = await db.query(query, [`%${searchTerm}%`, limit]);
    return result.rows;
  }
}

module.exports = new Brand();