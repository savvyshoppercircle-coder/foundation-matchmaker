import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Search } from 'lucide-react';
import Button from '../../components/UI/Button';
import Card, { CardHeader, CardContent } from '../../components/UI/Card';
import ProductForm from '../../components/Brand/ProductForm';
import LoadingSpinner from '../../components/UI/LoadingSpinner';

export default function BrandProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      // Mock API call - replace with actual API
      const mockProducts = [
        {
          id: 1,
          name: 'Pro Filt\'r Soft Matte Foundation',
          coverage: 'full',
          finish: 'matte',
          skin_type: 'oily',
          key_priorities: ['transfer-resistant'],
          review_rating: 4.5,
          review_count: 12500,
          is_verified: true
        },
        {
          id: 2,
          name: 'Hydrating Foundation',
          coverage: 'medium',
          finish: 'dewy',
          skin_type: 'dry',
          key_priorities: ['spf'],
          review_rating: 4.2,
          review_count: 8400,
          is_verified: false
        }
      ];
      setProducts(mockProducts);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProduct = async (productData) => {
    // Mock save - replace with actual API
    console.log('Saving product:', productData);
    setShowForm(false);
    setEditingProduct(null);
    fetchProducts(); // Refresh list
  };

  const handleEditProduct = (product) => {
    setEditingProduct(product);
    setShowForm(true);
  };

  const handleDeleteProduct = async (productId) => {
    if (confirm('Are you sure you want to delete this product?')) {
      // Mock delete - replace with actual API
      console.log('Deleting product:', productId);
      fetchProducts(); // Refresh list
    }
  };

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (showForm) {
    return (
      <ProductForm
        product={editingProduct}
        onSave={handleSaveProduct}
        onCancel={() => {
          setShowForm(false);
          setEditingProduct(null);
        }}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Products</h1>
          <p className="text-gray-600">Manage your foundation products</p>
        </div>
        <Button onClick={() => setShowForm(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Add Product
        </Button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
        <input
          type="text"
          placeholder="Search products..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-purple-500 focus:border-purple-500"
        />
      </div>

      {/* Products List */}
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold">Your Products ({filteredProducts.length})</h2>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center items-center h-32">
              <LoadingSpinner />
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500 mb-4">No products found</p>
              <Button onClick={() => setShowForm(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Add Your First Product
              </Button>
            </div>
          ) : (
            <div className="divide-y">
              {filteredProducts.map((product) => (
                <div key={product.id} className="py-4 first:pt-0 last:pb-0">
                  <div className="flex justify-between items-center">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-semibold text-lg">{product.name}</h3>
                        {!product.is_verified && (
                          <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded-full">
                            Pending Review
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                        <span>Coverage: {product.coverage}</span>
                        <span>Finish: {product.finish}</span>
                        <span>Skin: {product.skin_type}</span>
                        {product.review_rating && (
                          <span>Rating: {product.review_rating} ⭐ ({product.review_count} reviews)</span>
                        )}
                      </div>
                      {product.key_priorities && product.key_priorities.length > 0 && (
                        <div className="flex gap-2 mt-2">
                          {product.key_priorities.map(priority => (
                            <span
                              key={priority}
                              className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full"
                            >
                              {priority}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="flex gap-2 ml-4">
                      <Button
                        variant="outline"
                        onClick={() => handleEditProduct(product)}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => handleDeleteProduct(product.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}