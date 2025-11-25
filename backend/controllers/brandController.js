const BrandModel = require('../models/Brand');
const ProductModel = require('../models/Product');
const CompanyModel = require('../models/Company');
const { generateToken } = require('../middleware/auth');
const constants = require('../config/constants');
const affiliateConfig = require('../config/affiliate');

class BrandController {
  // Register a new brand/company
  async register(req, res) {
    try {
      const { name, contact_email, website_url, password } = req.body;

      // Validate required fields
      if (!name || !contact_email || !password) {
        return res.status(400).json({
          success: false,
          error: 'Name, email, and password are required'
        });
      }

      // Check if company already exists
      const existingCompany = await CompanyModel.findByEmail(contact_email);
      if (existingCompany) {
        return res.status(409).json({
          success: false,
          error: 'Company with this email already exists'
        });
      }

      // Create new company
      const company = await CompanyModel.create({
        name,
        contact_email,
        website_url,
        password // This should be hashed in the model
      });

      // Generate JWT token
      const token = generateToken({
        company_id: company.id,
        email: company.contact_email,
        tier: company.subscription_tier
      });

      res.status(201).json({
        success: true,
        message: 'Company registered successfully',
        data: {
          company: {
            id: company.id,
            name: company.name,
            email: company.contact_email,
            tier: company.subscription_tier
          },
          token
        }
      });

    } catch (error) {
      console.error('Brand registration error:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error during registration'
      });
    }
  }

  // Login brand/company
  async login(req, res) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({
          success: false,
          error: 'Email and password are required'
        });
      }

      // Authenticate company
      const company = await CompanyModel.authenticate(email, password);
      if (!company) {
        return res.status(401).json({
          success: false,
          error: 'Invalid email or password'
        });
      }

      // Generate JWT token
      const token = generateToken({
        company_id: company.id,
        email: company.contact_email,
        tier: company.subscription_tier
      });

      res.json({
        success: true,
        message: 'Login successful',
        data: {
          company: {
            id: company.id,
            name: company.name,
            email: company.contact_email,
            tier: company.subscription_tier,
            status: company.subscription_status
          },
          token
        }
      });

    } catch (error) {
      console.error('Brand login error:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error during login'
      });
    }
  }

  // Get brand dashboard data
  async getDashboard(req, res) {
    try {
      const companyId = req.user.company_id;

      // Get company details
      const company = await CompanyModel.findById(companyId);
      if (!company) {
        return res.status(404).json({
          success: false,
          error: 'Company not found'
        });
      }

      // Get company's products
      const products = await ProductModel.findByCompany(companyId);

      // Get basic analytics
      const analytics = await this.getCompanyAnalytics(companyId);

      res.json({
        success: true,
        data: {
          company,
          products,
          analytics
        }
      });

    } catch (error) {
      console.error('Dashboard error:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error'
      });
    }
  }

  // Get company products
  async getProducts(req, res) {
    try {
      const companyId = req.user.company_id;
      const { page = 1, limit = 10, search } = req.query;

      const products = await ProductModel.findByCompany(companyId, {
        page: parseInt(page),
        limit: parseInt(limit),
        search
      });

      res.json({
        success: true,
        data: products
      });

    } catch (error) {
      console.error('Get products error:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error'
      });
    }
  }

  // Add new product
  async addProduct(req, res) {
  try {
    const companyId = req.user.company_id;
    const productData = {
      ...req.body,
      company_id: companyId
    };

    // Validate product data
    const validationError = this.validateProductData(productData);
    if (validationError) {
      return res.status(400).json({
        success: false,
        error: validationError
      });
    }

    // Auto-generate affiliate link if not provided
    if (!productData.affiliate_link && productData.base_product_url) {
      productData.affiliate_link = affiliateConfig.buildAffiliateLink(
        productData.base_product_url,
        productData.affiliate_network,
        productData.product_id
      );
    }

    // Create product
    const product = await ProductModel.create(productData);

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: product
    });

  } catch (error) {
    console.error('Add product error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error while creating product'
    });
  }
}

  // Update product
  async updateProduct(req, res) {
    try {
      const companyId = req.user.company_id;
      const productId = req.params.id;

      // Check if product belongs to company
      const existingProduct = await ProductModel.findById(productId);
      if (!existingProduct || existingProduct.company_id !== companyId) {
        return res.status(404).json({
          success: false,
          error: 'Product not found or access denied'
        });
      }

      const updatedProduct = await ProductModel.update(productId, req.body);

      res.json({
        success: true,
        message: 'Product updated successfully',
        data: updatedProduct
      });

    } catch (error) {
      console.error('Update product error:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error while updating product'
      });
    }
  }

  // Delete product
  async deleteProduct(req, res) {
    try {
      const companyId = req.user.company_id;
      const productId = req.params.id;

      // Check if product belongs to company
      const existingProduct = await ProductModel.findById(productId);
      if (!existingProduct || existingProduct.company_id !== companyId) {
        return res.status(404).json({
          success: false,
          error: 'Product not found or access denied'
        });
      }

      await ProductModel.delete(productId);

      res.json({
        success: true,
        message: 'Product deleted successfully'
      });

    } catch (error) {
      console.error('Delete product error:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error while deleting product'
      });
    }
  }

  // Get analytics for company
  async getAnalytics(req, res) {
    try {
      const companyId = req.user.company_id;
      const { period = '30d' } = req.query;

      const analytics = await this.getCompanyAnalytics(companyId, period);

      res.json({
        success: true,
        data: analytics
      });

    } catch (error) {
      console.error('Analytics error:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error while fetching analytics'
      });
    }
  }

  // Upgrade subscription
  async upgradeSubscription(req, res) {
    try {
      const companyId = req.user.company_id;
      const { tier } = req.body;

      const validTiers = ['pro', 'enterprise'];
      if (!validTiers.includes(tier)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid subscription tier'
        });
      }

      const updatedCompany = await CompanyModel.updateSubscription(companyId, tier);

      res.json({
        success: true,
        message: `Subscription upgraded to ${tier} tier`,
        data: {
          company: updatedCompany
        }
      });

    } catch (error) {
      console.error('Subscription upgrade error:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error while upgrading subscription'
      });
    }
  }

  // Helper method to validate product data
  validateProductData(data) {
    const { name, brand_id, coverage, finish, skin_type } = data;

    if (!name || !brand_id) {
      return 'Product name and brand are required';
    }

    if (coverage && !constants.VALIDATION.COVERAGE_TYPES.includes(coverage)) {
      return 'Invalid coverage type';
    }

    if (finish && !constants.VALIDATION.FINISH_TYPES.includes(finish)) {
      return 'Invalid finish type';
    }

    if (skin_type && !constants.VALIDATION.SKIN_TYPES.includes(skin_type)) {
      return 'Invalid skin type';
    }

    return null;
  }

  // Helper method to get company analytics
  async getCompanyAnalytics(companyId, period = '30d') {
    // This would typically query the analytics table
    // For now, return mock data
    return {
      period,
      totalProducts: 12,
      totalClicks: 1247,
      totalConversions: 89,
      conversionRate: 7.1,
      revenue: 2670,
      topProducts: [
        { name: 'Pro Filt\'r Foundation', clicks: 342, conversions: 28 },
        { name: 'Hydrating Tint', clicks: 298, conversions: 19 },
        { name: 'Matte Powder', clicks: 156, conversions: 12 }
      ],
      trafficSources: {
        direct: 45,
        search: 32,
        social: 15,
        referral: 8
      }
    };
  }
}

module.exports = new BrandController();