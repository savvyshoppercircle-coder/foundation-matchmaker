// Validation middleware for request data

const validateMatchRequest = (req, res, next) => {
  const { coverage, finish, skinType, priorities, matchType } = req.body;

  const validCoverage = ['sheer', 'medium', 'full'];
  const validFinish = ['dewy', 'natural', 'matte'];
  const validSkinType = ['oily', 'dry', 'combination', 'normal'];
  const validPriorities = ['cruelty-free', 'spf', 'transfer-resistant'];

  const errors = [];

  if (coverage && !validCoverage.includes(coverage)) {
    errors.push('Invalid coverage type');
  }

  if (finish && !validFinish.includes(finish)) {
    errors.push('Invalid finish type');
  }

  if (skinType && !validSkinType.includes(skinType)) {
    errors.push('Invalid skin type');
  }

  if (priorities && Array.isArray(priorities)) {
    priorities.forEach(priority => {
      if (!validPriorities.includes(priority)) {
        errors.push(`Invalid priority: ${priority}`);
      }
    });
  }

  if (matchType && !['from-scratch', 'existing-shade'].includes(matchType)) {
    errors.push('Invalid match type');
  }

  if (errors.length > 0) {
    return res.status(400).json({ 
      error: 'Validation failed', 
      details: errors 
    });
  }

  next();
};

const validateShadeMatchRequest = (req, res, next) => {
  const { shadeBrand, shadeName } = req.body;

  if (!shadeBrand || !shadeName) {
    return res.status(400).json({ 
      error: 'Shade brand and name are required for shade matching' 
    });
  }

  next();
};

const validateProductCreate = (req, res, next) => {
  const { name, brand_id, coverage, finish, skin_type } = req.body;

  if (!name || !brand_id) {
    return res.status(400).json({ 
      error: 'Product name and brand ID are required' 
    });
  }

  const validCoverage = ['sheer', 'medium', 'full'];
  const validFinish = ['dewy', 'natural', 'matte'];
  const validSkinType = ['oily', 'dry', 'combination', 'normal'];

  if (coverage && !validCoverage.includes(coverage)) {
    return res.status(400).json({ error: 'Invalid coverage type' });
  }

  if (finish && !validFinish.includes(finish)) {
    return res.status(400).json({ error: 'Invalid finish type' });
  }

  if (skin_type && !validSkinType.includes(skin_type)) {
    return res.status(400).json({ error: 'Invalid skin type' });
  }

  next();
};

module.exports = {
  validateMatchRequest,
  validateShadeMatchRequest,
  validateProductCreate
};