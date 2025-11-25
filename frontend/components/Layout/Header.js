import Link from 'next/link';

export default function Header() {
  return (
    <header className="bg-white shadow-sm border-b">
      <div className="container mx-auto px-4 py-4">
        <div className="flex justify-between items-center">
          <Link href="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-purple-600 rounded-full"></div>
            <span className="text-xl font-bold text-gray-900">Foundation Matchmaker</span>
          </Link>
          
          <nav className="flex space-x-6">
            <Link href="/" className="text-gray-600 hover:text-purple-600 font-medium">
              Home
            </Link>
            <Link href="/brand/login" className="text-gray-600 hover:text-purple-600 font-medium">
              For Brands
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}