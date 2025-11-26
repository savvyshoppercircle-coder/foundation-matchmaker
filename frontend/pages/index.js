import { useState } from 'react';
import { Search, Filter, Star, Shield, Sun, Camera, Sparkles, Users } from 'lucide-react';
import Header from '../components/Layout/Header';
import Footer from '../components/Layout/Footer';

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

  const startMatching = () => {
    setStep(1);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50">
      <Header />
      
      {/* Show Hero Section only on step 1 */}
      {step === 1 && (
        <>
          {/* Hero Section */}
          <section className="relative overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
              <div className="text-center">
                <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
                  Find Your Perfect
                  <span className="bg-gradient-to-r from-purple-600 to-pink-500 bg-clip-text text-transparent"> Foundation Match</span>
                </h1>
                <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
                  AI-powered technology that analyzes your skin tone and matches you with the perfect foundation shades across 100+ beauty brands.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <button 
                    onClick={startMatching}
                    className="bg-gradient-to-r from-purple-600 to-pink-500 text-white px-8 py-4 rounded-xl font-semibold hover:shadow-xl transition-all flex items-center justify-center"
                  >
                    <Camera className="w-5 h-5 mr-2" />
                    Start Matching
                  </button>
                  <button className="border border-gray-300 text-gray-700 px-8 py-4 rounded-xl font-semibold hover:border-purple-300 transition-colors">
                    Learn More
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Features Section */}
          <section className="py-20 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center mb-16">
                <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                  How It Works
                </h2>
                <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                  Our advanced AI technology makes finding your perfect foundation match simple and accurate.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="text-center p-8 rounded-2xl bg-gradient-to-br from-purple-50 to-pink-50">
                  <div className="bg-white w-16 h-16 rounded-xl shadow-sm flex items-center justify-center mx-auto mb-6">
                    <Camera className="w-8 h-8 text-purple-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-4">Upload Photo</h3>
                  <p className="text-gray-600">
                    Take or upload a well-lit selfie. Our AI analyzes your skin tone, undertones, and complexion.
                  </p>
                </div>

                <div className="text-center p-8 rounded-2xl bg-gradient-to-br from-blue-50 to-cyan-50">
                  <div className="bg-white w-16 h-16 rounded-xl shadow-sm flex items-center justify-center mx-auto mb-6">
                    <Sparkles className="w-8 h-8 text-blue-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-4">AI Analysis</h3>
                  <p className="text-gray-600">
                    Our machine learning algorithm matches you with perfect foundation shades across all major brands.
                  </p>
                </div>

                <div className="text-center p-8 rounded-2xl bg-gradient-to-br from-green-50 to-emerald-50">
                  <div className="bg-white w-16 h-16 rounded-xl shadow-sm flex items-center justify-center mx-auto mb-6">
                    <Users className="w-8 h-8 text-green-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-4">Get Results</h3>
                  <p className="text-gray-600">
                    Receive personalized matches with swatches, brand recommendations, and purchase links.
                  </p>
                </div>
              </div>
            </div>
          </section>
        </>
      )}

      {/* Show Matching Wizard when user starts the process (steps 2-4) */}
      {(step === 2 || step === 3 || step === 4) && (
        <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-100 py-8">
          <div className="container mx-auto px-4">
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

            {/* Your existing wizard steps (2, 3, 4) go here */}
            {/* Step 2: Preferences */}
            {step === 2 && (
              <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-xl p-8">
                <h2 className="text-2xl font-bold mb-6">Tell us about your preferences</h2>
                
                {/* Your existing step 2 content */}
                {/* Coverage, Finish, Skin Type, etc. */}
              </div>
            )}

            {/* Step 3: Priorities */}
            {step === 3 && (
              <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-xl p-8">
                <h2 className="text-2xl font-bold mb-6">Any specific priorities?</h2>
                {/* Your existing step 3 content */}
              </div>
            )}

            {/* Step 4: Results */}
            {step === 4 && (
              <div className="max-w-4xl mx-auto">
                <div className="bg-white rounded-2xl shadow-xl p-8 mb-6">
                  <h2 className="text-2xl font-bold mb-2">Your Perfect Foundation Matches</h2>
                  {/* Your existing step 4 content */}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Show CTA Section only on step 1 */}
      {step === 1 && (
        <section className="py-20 bg-gradient-to-r from-purple-600 to-pink-500">
          <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
              Ready to Find Your Perfect Match?
            </h2>
            <p className="text-xl text-purple-100 mb-8">
              Join thousands of users who found their ideal foundation with our AI technology.
            </p>
            <button 
              onClick={startMatching}
              className="bg-white text-purple-600 px-8 py-4 rounded-xl font-semibold hover:shadow-2xl transition-all"
            >
              Start Free Matching
            </button>
          </div>
        </section>
      )}

      <Footer />
    </div>
  );
}
