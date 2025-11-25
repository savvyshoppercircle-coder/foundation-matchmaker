import { useState } from 'react';
import { Search, Filter, Star, Shield, Sun } from 'lucide-react';

export default function Home() {
  const [step, setStep] = useState(1);
  const [userData, setUserData] = useState({
    coverage: '',
    finish: '',
    skinType: '',
    shadeBrand: '',
    shadeName: '',
    priorities: [],
    matchType: 'from-scratch'
  });

  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleInputChange = (field, value) => {
    setUserData(prev => ({ ...prev, [field]: value }));
  };

  const handlePriorityToggle = (priority) => {
    setUserData(prev => ({
      ...prev,
      priorities: prev.priorities.includes(priority)
        ? prev.priorities.filter(p => p !== priority)
        : [...prev.priorities, priority]
    }));
  };

  const findMatches = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/match`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData)
      });
      const data = await response.json();
      setResults(data.matches);
      setStep(4);
    } catch (error) {
      console.error('Error finding matches:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-100">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <header className="text-center mb-12">
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-4">
            Foundation Matchmaker
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Find your perfect foundation match using AI-powered technology and our extensive database.
          </p>
        </header>

        {/* Progress Steps */}
        <div className="max-w-4xl mx-auto mb-12">
          <div className="flex justify-between items-center">
            {[1, 2, 3, 4].map((stepNumber) => (
              <div key={stepNumber} className="flex items-center">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  step >= stepNumber ? 'bg-purple-600 text-white' : 'bg-gray-300 text-gray-600'
                }`}>
                  {stepNumber}
                </div>
                {stepNumber < 4 && (
                  <div className={`w-24 h-1 ${step > stepNumber ? 'bg-purple-600' : 'bg-gray-300'}`} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Step 1: Match Type */}
        {step === 1 && (
          <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-xl p-8">
            <h2 className="text-2xl font-bold mb-6">How would you like to find your match?</h2>
            <div className="grid md:grid-cols-2 gap-6">
              <button
                onClick={() => {
                  handleInputChange('matchType', 'from-scratch');
                  setStep(2);
                }}
                className="p-6 border-2 border-gray-200 rounded-xl hover:border-purple-500 hover:bg-purple-50 transition-all text-left"
              >
                <Search className="w-8 h-8 text-purple-600 mb-3" />
                <h3 className="font-semibold text-lg mb-2">Find From Scratch</h3>
                <p className="text-gray-600">I'll help you find your perfect match based on your preferences</p>
              </button>
              
              <button
                onClick={() => {
                  handleInputChange('matchType', 'existing-shade');
                  setStep(2);
                }}
                className="p-6 border-2 border-gray-200 rounded-xl hover:border-purple-500 hover:bg-purple-50 transition-all text-left"
              >
                <Filter className="w-8 h-8 text-purple-600 mb-3" />
                <h3 className="font-semibold text-lg mb-2">I Have a Shade</h3>
                <p className="text-gray-600">Match from an existing foundation shade you already love</p>
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Preferences */}
        {step === 2 && (
          <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-xl p-8">
            <h2 className="text-2xl font-bold mb-6">Tell us about your preferences</h2>
            
            {/* Coverage */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-3">Coverage Desired</label>
              <div className="grid grid-cols-3 gap-3">
                {['Sheer', 'Medium', 'Full'].map((coverage) => (
                  <button
                    key={coverage}
                    onClick={() => handleInputChange('coverage', coverage.toLowerCase())}
                    className={`p-3 border-2 rounded-lg text-sm font-medium ${
                      userData.coverage === coverage.toLowerCase()
                        ? 'border-purple-500 bg-purple-50 text-purple-700'
                        : 'border-gray-200 text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    {coverage}
                  </button>
                ))}
              </div>
            </div>

            {/* Finish */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-3">Finish</label>
              <div className="grid grid-cols-3 gap-3">
                {['Dewy', 'Natural', 'Matte'].map((finish) => (
                  <button
                    key={finish}
                    onClick={() => handleInputChange('finish', finish.toLowerCase())}
                    className={`p-3 border-2 rounded-lg text-sm font-medium ${
                      userData.finish === finish.toLowerCase()
                        ? 'border-purple-500 bg-purple-50 text-purple-700'
                        : 'border-gray-200 text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    {finish}
                  </button>
                ))}
              </div>
            </div>

            {/* Skin Type */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-3">Skin Type</label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {['Oily', 'Dry', 'Combination', 'Normal'].map((skinType) => (
                  <button
                    key={skinType}
                    onClick={() => handleInputChange('skinType', skinType.toLowerCase())}
                    className={`p-3 border-2 rounded-lg text-sm font-medium ${
                      userData.skinType === skinType.toLowerCase()
                        ? 'border-purple-500 bg-purple-50 text-purple-700'
                        : 'border-gray-200 text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    {skinType}
                  </button>
                ))}
              </div>
            </div>

            {/* Existing Shade (if applicable) */}
            {userData.matchType === 'existing-shade' && (
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-3">Your Current Shade</label>
                <div className="grid grid-cols-2 gap-4">
                  <select
                    value={userData.shadeBrand}
                    onChange={(e) => handleInputChange('shadeBrand', e.target.value)}
                    className="p-3 border-2 border-gray-200 rounded-lg"
                  >
                    <option value="">Select Brand</option>
                    <option value="fenty">Fenty Beauty</option>
                    <option value="loreal">L'Oréal</option>
                    <option value="estee">Estée Lauder</option>
                    <option value="nars">NARS</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Shade name/number"
                    value={userData.shadeName}
                    onChange={(e) => handleInputChange('shadeName', e.target.value)}
                    className="p-3 border-2 border-gray-200 rounded-lg"
                  />
                </div>
              </div>
            )}

            <button
              onClick={() => setStep(3)}
              disabled={!userData.coverage || !userData.finish || !userData.skinType}
              className="w-full bg-purple-600 text-white py-4 rounded-lg font-semibold hover:bg-purple-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              Continue to Priorities
            </button>
          </div>
        )}

        {/* Step 3: Priorities */}
        {step === 3 && (
          <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-xl p-8">
            <h2 className="text-2xl font-bold mb-6">Any specific priorities?</h2>
            <p className="text-gray-600 mb-6">Select all that apply to you</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
              {[
                { id: 'cruelty-free', label: 'Cruelty-Free', icon: Shield },
                { id: 'spf', label: 'SPF Protection', icon: Sun },
                { id: 'transfer-resistant', label: 'Transfer-Resistant', icon: Star }
              ].map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => handlePriorityToggle(id)}
                  className={`p-4 border-2 rounded-xl flex items-center space-x-3 text-left ${
                    userData.priorities.includes(id)
                      ? 'border-purple-500 bg-purple-50 text-purple-700'
                      : 'border-gray-200 text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{label}</span>
                </button>
              ))}
            </div>

            <button
              onClick={findMatches}
              disabled={loading}
              className="w-full bg-purple-600 text-white py-4 rounded-lg font-semibold hover:bg-purple-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              {loading ? 'Finding Your Perfect Matches...' : 'Find My Matches'}
            </button>
          </div>
        )}

        {/* Step 4: Results */}
        {step === 4 && (
          <div className="max-w-4xl mx-auto">
            <div className="bg-white rounded-2xl shadow-xl p-8 mb-6">
              <h2 className="text-2xl font-bold mb-2">Your Perfect Foundation Matches</h2>
              <p className="text-gray-600 mb-6">We found {results.length} products that match your criteria</p>
              
              <div className="space-y-6">
                {results.map((product, index) => (
                  <div key={index} className="border-2 border-gray-100 rounded-xl p-6 hover:border-purple-200 transition-all">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="font-bold text-lg">{product.name}</h3>
                        <p className="text-gray-600">{product.brand}</p>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-purple-600">{product.matchScore}%</div>
                        <div className="text-sm text-gray-500">match</div>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4 text-sm">
                      <div>
                        <span className="font-medium">Coverage:</span> {product.coverage}
                      </div>
                      <div>
                        <span className="font-medium">Finish:</span> {product.finish}
                      </div>
                      <div>
                        <span className="font-medium">Skin Type:</span> {product.skinType}
                      </div>
                      <div>
                        <span className="font-medium">Your Shade:</span> {product.recommendedShade}
                      </div>
                    </div>

                    {product.reviewCount > 0 && (
                      <div className="flex items-center mb-4 text-sm">
                        <Star className="w-4 h-4 text-yellow-400 fill-current mr-1" />
                        <span className="font-medium">{product.rating}</span>
                        <span className="text-gray-500 ml-1">({product.reviewCount}+ reviews)</span>
                      </div>
                    )}

                    <div className="flex justify-between items-center">
                      <div className="flex space-x-2">
                        {product.priorities?.map(priority => (
                          <span key={priority} className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded">
                            {priority}
                          </span>
                        ))}
                      </div>
                      <a
                        href={product.affiliateLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-purple-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-purple-700 transition-colors"
                      >
                        View Product
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={() => {
                setStep(1);
                setUserData({
                  coverage: '',
                  finish: '',
                  skinType: '',
                  shadeBrand: '',
                  shadeName: '',
                  priorities: [],
                  matchType: 'from-scratch'
                });
                setResults([]);
              }}
              className="text-purple-600 font-semibold hover:text-purple-700"
            >
              Start New Search
            </button>
          </div>
        )}
      </div>
    </div>
  );
}