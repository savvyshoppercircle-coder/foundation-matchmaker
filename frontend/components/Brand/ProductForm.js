import { useState } from 'react';
import { X, Upload } from 'lucide-react';
import Button from '../UI/Button';
import LoadingSpinner from '../UI/LoadingSpinner';

export default function ProductForm({ product = null, onSave, onCancel }) {
  const [formData, setFormData] = useState({
    name: product?.name || '',
    brand_id: product?.brand_id || '',
    coverage: product?.coverage || '',
    finish: product?.finish || '',
    skin_type: product?.skin_type || '',
    key_priorities: product?.key_priorities || [],
    affiliate_link: product?.affiliate_link || '',
    description: product?.description || ''
  });
  
  const [loading, setLoading] = useState(false);
  const [shades, setShades] = useState(product?.shades || []);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handlePriorityToggle = (priority) => {
    setFormData(prev => ({
      ...prev,
      key_priorities: prev.key_priorities.includes(priority)
        ? prev.key_priorities.filter(p => p !== priority)
        : [...prev.key_priorities, priority]
    }));
  };

  const addShade = () => {
    setShades(prev => [...prev, { id: Date.now(), name: '', hex_value: '' }]);
  };

  const updateShade = (index, field, value) => {
    setShades(prev => prev.map((shade, i) => 
      i === index ? { ...shade, [field]: value } : shade
    ));
  };

  const removeShade = (index) => {
    setShades(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const productData = {
        ...formData,
        shades: shades.filter(shade => shade.name.trim() !== '')
      };
      
      await onSave(productData);
    } catch (error) {
      console.error('Error saving product:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-sm border p-6">
      <h2 className="text-2xl font-bold mb-6">
        {product ? 'Edit Product' : 'Add New Product'}
      </h2>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Product Name *
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-purple-500 focus:border-purple-500"
              placeholder="e.g., Pro Filt'r Soft Matte Foundation"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Brand *
            </label>
            <select
              required
              value={formData.brand_id}
              onChange={(e) => handleInputChange('brand_id', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-purple-500 focus:border-purple-500"
            >
              <option value="">Select Brand</option>
              <option value="fenty">Fenty Beauty</option>
              <option value="loreal">L'Oréal</option>
              <option value="estee">Estée Lauder</option>
              <option value="nars">NARS</option>
            </select>
          </div>
        </div>

        {/* Product Attributes */}
        <div className="grid md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Coverage *
            </label>
            <select
              required
              value={formData.coverage}
              onChange={(e) => handleInputChange('coverage', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-purple-500 focus:border-purple-500"
            >
              <option value="">Select Coverage</option>
              <option value="sheer">Sheer</option>
              <option value="medium">Medium</option>
              <option value="full">Full</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Finish *
            </label>
            <select
              required
              value={formData.finish}
              onChange={(e) => handleInputChange('finish', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-purple-500 focus:border-purple-500"
            >
              <option value="">Select Finish</option>
              <option value="dewy">Dewy</option>
              <option value="natural">Natural</option>
              <option value="matte">Matte</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Skin Type *
            </label>
            <select
              required
              value={formData.skin_type}
              onChange={(e) => handleInputChange('skin_type', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-purple-500 focus:border-purple-500"
            >
              <option value="">Select Skin Type</option>
              <option value="oily">Oily</option>
              <option value="dry">Dry</option>
              <option value="combination">Combination</option>
              <option value="normal">Normal</option>
            </select>
          </div>
        </div>

        {/* Priorities */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Key Features
          </label>
          <div className="flex flex-wrap gap-3">
            {['cruelty-free', 'spf', 'transfer-resistant'].map((priority) => (
              <button
                key={priority}
                type="button"
                onClick={() => handlePriorityToggle(priority)}
                className={`px-4 py-2 rounded-full text-sm font-medium border-2 transition-colors ${
                  formData.key_priorities.includes(priority)
                    ? 'border-purple-500 bg-purple-50 text-purple-700'
                    : 'border-gray-300 text-gray-700 hover:border-gray-400'
                }`}
              >
                {priority.split('-').map(word => 
                  word.charAt(0).toUpperCase() + word.slice(1)
                ).join(' ')}
              </button>
            ))}
          </div>
        </div>

        {/* Affiliate Link */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Affiliate Link
          </label>
          <input
            type="url"
            value={formData.affiliate_link}
            onChange={(e) => handleInputChange('affiliate_link', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-purple-500 focus:border-purple-500"
            placeholder="https://example.com/product"
          />
        </div>

        {/* Shades */}
        <div>
          <div className="flex justify-between items-center mb-4">
            <label className="block text-sm font-medium text-gray-700">
              Shade Range
            </label>
            <Button type="button" onClick={addShade} variant="outline">
              <Upload className="w-4 h-4 mr-2" />
              Add Shade
            </Button>
          </div>
          
          <div className="space-y-3">
            {shades.map((shade, index) => (
              <div key={shade.id} className="flex gap-3 items-center">
                <input
                  type="text"
                  placeholder="Shade name (e.g., 310, Sand)"
                  value={shade.name}
                  onChange={(e) => updateShade(index, 'name', e.target.value)}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-purple-500 focus:border-purple-500"
                />
                <input
                  type="color"
                  value={shade.hex_value || '#ffffff'}
                  onChange={(e) => updateShade(index, 'hex_value', e.target.value)}
                  className="w-12 h-10 border border-gray-300 rounded-md"
                />
                <button
                  type="button"
                  onClick={() => removeShade(index)}
                  className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Description
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => handleInputChange('description', e.target.value)}
            rows={4}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-purple-500 focus:border-purple-500"
            placeholder="Describe the product features and benefits..."
          />
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-4 pt-6 border-t">
          <Button type="button" variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? <LoadingSpinner size="small" /> : 'Save Product'}
          </Button>
        </div>
      </form>
    </div>
  );
}