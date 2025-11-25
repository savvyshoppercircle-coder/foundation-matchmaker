const db = require('./database');

class Product {
  // Create a new product
  // In your Product model, add affiliate network tracking
async create(productData) {
  const {
    company_id,
    brand_id,
    name,
    coverage,
    finish,
    skin_type,
    key_priorities = [],
    affiliate_link,
    affiliate_network, 
    affiliate_id,      
    review_rating = 0.0,
    review_count = 0
  } = productData;

  const query = `
    INSERT INTO products (
      company_id, brand_id, name, coverage, finish, skin_type, 
      key_priorities, affiliate_link, affiliate_network, affiliate_id,
      review_rating, review_count
    ) 
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
    RETURNING *
  `;

  const values = [
    company_id,
    brand_id,
    name,
    coverage,
    finish,
    skin_type,
    key_priorities,
    affiliate_link,
    affiliate_network,
    affiliate_id,
    review_rating,
    review_count
  ];

  const result = await db.query(query, values);
  return result.rows[0];
}

  // Find products by criteria
  async findByCriteria(criteria) {
    const {
      coverage,
      finish,
      skin_type,
      priorities = [],
      limit = 20,
      offset = 0
    } = criteria;

    let query = `
      SELECT 
        p.*,
        b.name as brand_name,
        b.is_cruelty_free,
        c.subscription_tier,
        c.subscription_status
      FROM products p
      JOIN brands b ON p.brand_id = b.id
      LEFT JOIN companies c ON p.company_id = c.id
      WHERE p.is_verified = true
    `;

    const values = [];
    let paramCount = 0;

    if (coverage) {
      paramCount++;
      query += ` AND p.coverage = $${paramCount}`;
      values.push(coverage);
    }

    if (finish) {
      paramCount++;
      query += ` AND p.finish = $${paramCount}`;
      values.push(finish);
    }

    if (skin_type) {
      paramCount++;
      query += ` AND p.skin_type = $${paramCount}`;
      values.push(skin_type);
    }

    if (priorities.length > 0) {
      paramCount++;
      query += ` AND p.key_priorities && $${paramCount}`;
      values.push(priorities);
    }

    query += ` ORDER BY p.review_rating DESC, p.review_count DESC LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}`;
    values.push(limit, offset);

    const result = await db.query(query, values);
    return result.rows;
  }

  // Get products by brand
  async findByBrand(brandId, companyId = null) {
    let query = `
      SELECT p.*, b.name as brand_name
      FROM products p
      JOIN brands b ON p.brand_id = b.id
      WHERE p.brand_id = $1
    `;

    const values = [brandId];

    if (companyId) {
      query += ` AND p.company_id = $2`;
      values.push(companyId);
    }

    query += ` ORDER BY p.created_at DESC`;

    const result = await db.query(query, values);
    return result.rows;
  }

  // Update product
  async update(id, updateData) {
    const allowedFields = [
      'name', 'coverage', 'finish', 'skin_type', 'key_priorities',
      'affiliate_link', 'review_rating', 'review_count', 'is_verified'
    ];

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
    setClause.push(`updated_at = $${paramCount}`);
    values.push(new Date());

    paramCount++;
    values.push(id);

    const query = `
      UPDATE products 
      SET ${setClause.join(', ')}
      WHERE id = $${paramCount}
      RETURNING *
    `;

    const result = await db.query(query, values);
    return result.rows[0];
  }

  // Delete product
  async delete(id) {
    const query = 'DELETE FROM products WHERE id = $1 RETURNING *';
    const result = await db.query(query, [id]);
    return result.rows[0];
  }

  // Get product with shades
  async findByIdWithShades(id) {
    const productQuery = `
      SELECT p.*, b.name as brand_name
      FROM products p
      JOIN brands b ON p.brand_id = b.id
      WHERE p.id = $1
    `;

    const shadesQuery = `
      SELECT s.*
      FROM shades s
      WHERE s.product_id = $1
      ORDER BY s.name
    `;

    const [productResult, shadesResult] = await Promise.all([
      db.query(productQuery, [id]),
      db.query(shadesQuery, [id])
    ]);

    if (productResult.rows.length === 0) {
      return null;
    }

    const product = productResult.rows[0];
    product.shades = shadesResult.rows;

    return product;
  }
}

module.exports = new Product();