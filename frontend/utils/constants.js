export const COVERAGE_TYPES = ['sheer', 'medium', 'full'];
export const FINISH_TYPES = ['dewy', 'natural', 'matte'];
export const SKIN_TYPES = ['oily', 'dry', 'combination', 'normal'];
export const PRIORITIES = ['cruelty-free', 'spf', 'transfer-resistant'];

export const BRANDS = [
  { id: 'fenty', name: 'Fenty Beauty' },
  { id: 'loreal', name: 'L\'Oréal' },
  { id: 'estee', name: 'Estée Lauder' },
  { id: 'nars', name: 'NARS' },
  { id: 'ilia', name: 'Ilia' },
  { id: 'rare', name: 'Rare Beauty' },
  { id: 'huda', name: 'Huda Beauty' },
];

export const SUBSCRIPTION_TIERS = {
  basic: { name: 'Basic', price: 0, features: ['Product listing', 'Standard affiliate commission'] },
  pro: { name: 'Pro', price: 99, features: ['Priority placement', 'Featured badge', 'Basic analytics'] },
  enterprise: { name: 'Enterprise', price: 299, features: ['Guaranteed top placement', 'Advanced analytics', 'API access'] }
};