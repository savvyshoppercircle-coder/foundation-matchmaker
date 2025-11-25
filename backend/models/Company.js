const db = require('./database');
const bcrypt = require('bcrypt');
const constants = require('../config/constants');

class Company {
  // Find company by ID
  async findById(id) {
    const query = 'SELECT id, name, contact_email, website_url, subscription_tier, subscription_status, created_at FROM companies WHERE id = $1';
    const result = await db.query(query, [id]);
    return result.rows[0];
  }

  // Find company by email
  async findByEmail(email) {
    const query = 'SELECT * FROM companies WHERE contact_email = $1';
    const result = await db.query(query, [email]);
    return result.rows[0];
  }

  // Create new company
  async create(companyData) {
    const { name, contact_email, website_url, password } = companyData;

    // Hash password
    const hashedPassword = await bcrypt.hash(password, constants.SECURITY.SALT_ROUNDS);

    const query = `
      INSERT INTO companies (name, contact_email, website_url, password_hash)
      VALUES ($1, $2, $3, $4)
      RETURNING id, name, contact_email, website_url, subscription_tier, subscription_status, created_at
    `;

    const values = [name, contact_email, website_url, hashedPassword];
    const result = await db.query(query, values);
    return result.rows[0];
  }

  // Authenticate company
  async authenticate(email, password) {
    const query = 'SELECT * FROM companies WHERE contact_email = $1';
    const result = await db.query(query, [email]);
    
    if (result.rows.length === 0) {
      return null;
    }

    const company = result.rows[0];
    const isValidPassword = await bcrypt.compare(password, company.password_hash);

    if (!isValidPassword) {
      return null;
    }

    // Return company data without password hash
    const { password_hash, ...companyWithoutPassword } = company;
    return companyWithoutPassword;
  }

  // Update company subscription
  async updateSubscription(companyId, tier) {
    const query = `
      UPDATE companies 
      SET subscription_tier = $1, 
          subscription_status = 'active',
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
      RETURNING id, name, contact_email, subscription_tier, subscription_status
    `;

    const result = await db.query(query, [tier, companyId]);
    return result.rows[0];
  }

  // Update company profile
  async updateProfile(companyId, updateData) {
    const allowedFields = ['name', 'website_url'];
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
    values.push(companyId);

    const query = `
      UPDATE companies 
      SET ${setClause.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE id = $${paramCount}
      RETURNING id, name, contact_email, website_url, subscription_tier, subscription_status
    `;

    const result = await db.query(query, values);
    return result.rows[0];
  }

  // Get company statistics
  async getStats(companyId) {
    const productsQuery = `
      SELECT 
        COUNT(*) as total_products,
        COUNT(CASE WHEN is_verified = true THEN 1 END) as verified_products,
        AVG(review_rating) as avg_rating,
        SUM(review_count) as total_reviews
      FROM products 
      WHERE company_id = $1
    `;

    const matchesQuery = `
      SELECT COUNT(*) as total_matches
      FROM shade_matches 
      WHERE added_by = $1
    `;

    const [productsResult, matchesResult] = await Promise.all([
      db.query(productsQuery, [companyId]),
      db.query(matchesQuery, [companyId])
    ]);

    return {
      products: productsResult.rows[0],
      matches: matchesResult.rows[0]
    };
  }
}

module.exports = new Company();