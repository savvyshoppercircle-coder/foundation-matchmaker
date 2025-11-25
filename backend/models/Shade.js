const db = require('./database');

class Shade {
  // Find shade by ID
  async findById(id) {
    const query = `
      SELECT s.*, p.name as product_name, b.name as brand_name
      FROM shades s
      JOIN products p ON s.product_id = p.id
      JOIN brands b ON p.brand_id = b.id
      WHERE s.id = $1
    `;
    const result = await db.query(query, [id]);
    return result.rows[0];
  }

  // Find shades by product ID
  async findByProductId(productId) {
    const query = 'SELECT * FROM shades WHERE product_id = $1 ORDER BY name';
    const result = await db.query(query, [productId]);
    return result.rows;
  }

  // Create new shade
  async create(shadeData) {
    const { product_id, name, hex_value, undertone, intensity } = shadeData;

    const query = `
      INSERT INTO shades (product_id, name, hex_value, undertone, intensity)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `;

    const values = [product_id, name, hex_value, undertone, intensity];
    const result = await db.query(query, values);
    return result.rows[0];
  }

  // Create multiple shades
  async createMultiple(shadesData) {
    const client = await db.getClient();
    
    try {
      await client.query('BEGIN');

      const createdShades = [];
      
      for (const shadeData of shadesData) {
        const { product_id, name, hex_value, undertone, intensity } = shadeData;
        
        const query = `
          INSERT INTO shades (product_id, name, hex_value, undertone, intensity)
          VALUES ($1, $2, $3, $4, $5)
          RETURNING *
        `;

        const result = await client.query(query, [product_id, name, hex_value, undertone, intensity]);
        createdShades.push(result.rows[0]);
      }

      await client.query('COMMIT');
      return createdShades;

    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  // Update shade
  async update(id, updateData) {
    const allowedFields = ['name', 'hex_value', 'undertone', 'intensity'];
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
      UPDATE shades 
      SET ${setClause.join(', ')}
      WHERE id = $${paramCount}
      RETURNING *
    `;

    const result = await db.query(query, values);
    return result.rows[0];
  }

  // Delete shade
  async delete(id) {
    const query = 'DELETE FROM shades WHERE id = $1 RETURNING *';
    const result = await db.query(query, [id]);
    return result.rows[0];
  }

  // Find shade matches
  async findMatches(sourceBrand, sourceShadeName, confidence = null) {
    let query = `
      SELECT 
        sm.*,
        s_source.name as source_shade_name,
        s_target.name as target_shade_name,
        p_target.name as target_product_name,
        b_target.name as target_brand_name,
        p_target.affiliate_link
      FROM shade_matches sm
      JOIN shades s_source ON sm.source_shade_id = s_source.id
      JOIN shades s_target ON sm.target_shade_id = s_target.id
      JOIN products p_target ON sm.target_product_id = p_target.id
      JOIN brands b_target ON p_target.brand_id = b_target.id
      JOIN brands b_source ON s_source.product_id = b_source.id
      WHERE b_source.name ILIKE $1 AND s_source.name ILIKE $2
      AND p_target.is_verified = true
      AND sm.verification_status = 'approved'
    `;

    const values = [`%${sourceBrand}%`, `%${sourceShadeName}%`];
    let paramCount = 2;

    if (confidence) {
      paramCount++;
      query += ` AND sm.match_confidence = $${paramCount}`;
      values.push(confidence);
    }

    query += ' ORDER BY sm.match_confidence DESC, p_target.review_rating DESC';

    const result = await db.query(query, values);
    return result.rows;
  }

  // Create shade match
  async createMatch(matchData) {
    const { source_shade_id, target_shade_id, target_product_id, match_confidence, added_by } = matchData;

    const query = `
      INSERT INTO shade_matches 
      (source_shade_id, target_shade_id, target_product_id, match_confidence, added_by)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `;

    const values = [source_shade_id, target_shade_id, target_product_id, match_confidence, added_by];
    const result = await db.query(query, values);
    return result.rows[0];
  }

  // Find similar shades by color
  async findSimilarByColor(hexValue, threshold = 0.1, limit = 10) {
    // This is a simplified color similarity search
    // In production, you'd want to use a proper color difference algorithm
    const query = `
      SELECT *, 
        ABS(
          (('x' || SUBSTRING(hex_value FROM 2))::bit(24)::integer -
          ('x' || SUBSTRING($1 FROM 2))::bit(24)::integer)
        )::decimal / (256*256*256) as color_distance
      FROM shades 
      WHERE hex_value IS NOT NULL
      ORDER BY color_distance ASC
      LIMIT $2
    `;

    const result = await db.query(query, [hexValue, limit]);
    return result.rows;
  }

  // Get shade statistics for a product
  async getShadeStats(productId) {
    const query = `
      SELECT 
        COUNT(*) as total_shades,
        COUNT(DISTINCT undertone) as unique_undertones,
        AVG(
          CASE WHEN hex_value IS NOT NULL THEN 1 ELSE 0 END
        ) as has_color_data
      FROM shades 
      WHERE product_id = $1
    `;

    const result = await db.query(query, [productId]);
    return result.rows[0];
  }
}

module.exports = new Shade();