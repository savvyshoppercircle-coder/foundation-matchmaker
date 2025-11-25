const ProductModel = require('../models/Product');
const ShadeModel = require('../models/Shade');

class MatchController {
  // Find matches based on user preferences
  async findMatches(req, res) {
    try {
      const userData = req.body;
      
      let matches = [];

      if (userData.matchType === 'existing-shade' && userData.shadeBrand && userData.shadeName) {
        matches = await this.findMatchesByExistingShade(userData);
      } else {
        matches = await this.findMatchesFromScratch(userData);
      }

      // Apply business logic (tier boosts, etc.)
      matches = await this.applyBusinessLogic(matches);

      res.json({
        success: true,
        matches: matches.slice(0, 10), // Return top 10 matches
        total: matches.length
      });

    } catch (error) {
      console.error('Match controller error:', error);
      res.status(500).json({ 
        success: false,
        error: 'Internal server error during matching process' 
      });
    }
  }

  // Find matches from scratch based on preferences
  async findMatchesFromScratch(userData) {
    const { coverage, finish, skinType, priorities = [] } = userData;

    const products = await ProductModel.findByCriteria({
      coverage,
      finish,
      skin_type: skinType,
      priorities,
      limit: 50
    });

    return products.map(product => this.calculateProductScore(product, userData));
  }

  // Find matches based on existing shade
  async findMatchesByExistingShade(userData) {
    const { shadeBrand, shadeName, coverage, finish, skinType, priorities = [] } = userData;

    // Find shade matches
    const shadeMatches = await ShadeModel.findMatches(shadeBrand, shadeName);
    
    const matches = [];
    
    for (const shadeMatch of shadeMatches) {
      const product = await ProductModel.findByIdWithShades(shadeMatch.target_product_id);
      
      if (product && product.is_verified) {
        const match = this.calculateProductScore(product, userData);
        
        // Apply shade match confidence boost
        if (shadeMatch.match_confidence === 'high') {
          match.matchScore = Math.min(match.matchScore + 15, 100);
        } else if (shadeMatch.match_confidence === 'medium') {
          match.matchScore = Math.min(match.matchScore + 10, 100);
        }
        
        match.recommendedShade = shadeMatch.target_shade_name;
        match.shadeMatchConfidence = shadeMatch.match_confidence;
        
        matches.push(match);
      }
    }

    return matches;
  }

  // Calculate match score for a product
  calculateProductScore(product, userData) {
    let score = 0;
    const { coverage, finish, skinType, priorities = [] } = userData;

    // Coverage match (25 points)
    if (product.coverage === coverage) score += 25;
    else if (coverage === 'medium' && ['sheer', 'full'].includes(product.coverage)) score += 15;

    // Finish match (25 points)
    if (product.finish === finish) score += 25;

    // Skin type match (25 points)
    if (product.skin_type === skinType) score += 25;

    // Priorities match (25 points)
    if (priorities.length > 0 && product.key_priorities) {
      const matchedPriorities = priorities.filter(p => 
        product.key_priorities.includes(p)
      );
      score += (matchedPriorities.length / priorities.length) * 25;
    }

    // Review quality bonus (up to 10 points)
    if (product.review_rating >= 4.5) score += 10;
    else if (product.review_rating >= 4.0) score += 5;
    else if (product.review_rating < 3.0) score -= 5;

    // Popularity bonus (up to 5 points)
    if (product.review_count > 1000) score += 5;
    else if (product.review_count > 100) score += 2;

    // Cruelty-free bonus if requested
    if (priorities.includes('cruelty-free') && product.is_cruelty_free) {
      score += 5;
    }

    return {
      id: product.id,
      name: product.name,
      brand: product.brand_name,
      coverage: product.coverage,
      finish: product.finish,
      skinType: product.skin_type,
      priorities: product.key_priorities || [],
      affiliateLink: product.affiliate_link,
      rating: product.review_rating,
      reviewCount: product.review_count,
      recommendedShade: 'Use shade finder',
      matchScore: Math.round(Math.min(Math.max(score, 0), 100)),
      isCrueltyFree: product.is_cruelty_free
    };
  }

  // Apply business logic (tier boosts, featured products, etc.)
  async applyBusinessLogic(matches) {
    for (let match of matches) {
      // Apply subscription tier boosts
      if (match.subscription_tier === 'pro') {
        match.matchScore = Math.min(match.matchScore + 5, 100);
        match.isFeatured = true;
      } else if (match.subscription_tier === 'enterprise') {
        match.matchScore = Math.min(match.matchScore + 10, 100);
        match.isFeatured = true;
        match.isEditorPick = true;
      }
    }

    return matches;
  }

  // Get match statistics
  async getMatchStats(req, res) {
    try {
      // This would typically query analytics data
      const stats = {
        totalMatches: 15427,
        successRate: 92.5,
        popularSearches: [
          { coverage: 'medium', finish: 'natural', count: 3421 },
          { coverage: 'full', finish: 'matte', count: 2987 },
          { coverage: 'sheer', finish: 'dewy', count: 2156 }
        ],
        topBrands: ['Fenty Beauty', 'L\'Oréal', 'Estée Lauder', 'NARS']
      };

      res.json({ success: true, stats });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }
}

module.exports = new MatchController();