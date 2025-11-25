// Application constants and configuration

module.exports = {
  // API Configuration
  API: {
    VERSION: '1.0.0',
    BASE_PATH: '/api',
    RATE_LIMIT: {
      WINDOW_MS: 15 * 60 * 1000, // 15 minutes
      MAX_REQUESTS: 100 // limit each IP to 100 requests per windowMs
    }
  },

  // Matching Algorithm Constants
  MATCHING: {
    WEIGHTS: {
      COVERAGE: 25,
      FINISH: 25,
      SKIN_TYPE: 25,
      PRIORITIES: 25
    },
    CONFIDENCE_LEVELS: {
      HIGH: { boost: 15, threshold: 0.9 },
      MEDIUM: { boost: 10, threshold: 0.7 },
      LOW: { boost: 5, threshold: 0.5 }
    },
    REVIEW_BONUS: {
      HIGH_RATING: 10,    // 4.5+ stars
      MEDIUM_RATING: 5,   // 4.0-4.4 stars
      POPULAR: 5,         // 1000+ reviews
      ESTABLISHED: 2      // 100+ reviews
    }
  },

  // Subscription Tiers
  SUBSCRIPTION_TIERS: {
    BASIC: {
      name: 'basic',
      price: 0,
      placement_boost: 0,
      features: ['product_listing', 'standard_affiliate']
    },
    PRO: {
      name: 'pro',
      price: 99,
      placement_boost: 5,
      features: ['priority_placement', 'featured_badge', 'basic_analytics']
    },
    ENTERPRISE: {
      name: 'enterprise',
      price: 299,
      placement_boost: 10,
      features: ['guaranteed_placement', 'advanced_analytics', 'api_access', 'dedicated_support']
    }
  },

  // Product Validation
  VALIDATION: {
    COVERAGE_TYPES: ['sheer', 'medium', 'full'],
    FINISH_TYPES: ['dewy', 'natural', 'matte'],
    SKIN_TYPES: ['oily', 'dry', 'combination', 'normal'],
    PRIORITIES: ['cruelty-free', 'spf', 'transfer-resistant'],
    UNDERTONES: ['cool', 'warm', 'neutral', 'olive']
  },

  // Security
  SECURITY: {
    JWT_EXPIRY: '24h',
    PASSWORD_MIN_LENGTH: 8,
    SALT_ROUNDS: 12
  },

  // Analytics Events
  ANALYTICS_EVENTS: {
    MATCH_SEARCH: 'match_search',
    PRODUCT_CLICK: 'product_click',
    BRAND_LOGIN: 'brand_login',
    PRODUCT_ADD: 'product_add',
    CONVERSION: 'conversion'
  },

  // Error Messages
  ERRORS: {
    DATABASE: {
      CONNECTION: 'Database connection failed',
      QUERY: 'Database query failed',
      UNIQUE_VIOLATION: 'Record already exists'
    },
    AUTH: {
      INVALID_TOKEN: 'Invalid or expired token',
      UNAUTHORIZED: 'Unauthorized access',
      INVALID_CREDENTIALS: 'Invalid email or password'
    },
    VALIDATION: {
      INVALID_EMAIL: 'Invalid email format',
      PASSWORD_TOO_WEAK: 'Password must be at least 8 characters',
      REQUIRED_FIELD: 'This field is required'
    },
    PRODUCT: {
      NOT_FOUND: 'Product not found',
      NOT_VERIFIED: 'Product is not verified',
      DUPLICATE: 'Product already exists'
    }
  }
};