export default function Footer() {
  return (
    <footer className="bg-gray-50 border-t border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-2">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Foundation Matchmaker</h3>
            <p className="text-gray-600 max-w-md">
              Find your perfect foundation match with AI-powered technology across all major beauty brands.
            </p>
          </div>
          
          <div>
            <h4 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-4">Product</h4>
            <ul className="space-y-2">
              <li><a href="/" className="text-gray-600 hover:text-purple-600">Home</a></li>
              <li><a href="/brand/login" className="text-gray-600 hover:text-purple-600">For Brands</a></li>
              <li><a href="#" className="text-gray-600 hover:text-purple-600">How It Works</a></li>
            </ul>
          </div>
          
          <div>
            <h4 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-4">Company</h4>
            <ul className="space-y-2">
              <li><a href="#" className="text-gray-600 hover:text-purple-600">About</a></li>
              <li><a href="#" className="text-gray-600 hover:text-purple-600">Contact</a></li>
              <li><a href="#" className="text-gray-600 hover:text-purple-600">Privacy Policy</a></li>
            </ul>
          </div>
        </div>
        
        <div className="mt-8 pt-8 border-t border-gray-200">
          <p className="text-gray-500 text-sm">
            © 2025 Foundation Matchmaker. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
