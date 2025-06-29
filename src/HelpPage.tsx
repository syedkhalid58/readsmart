import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaArrowLeft, FaEnvelope, FaUser, FaComment } from 'react-icons/fa';

export default function HelpPage() {
  const navigate = useNavigate();
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      // Create mailto link
      const subject = encodeURIComponent('ReadSmart Help Request');
      const body = encodeURIComponent(`
Name: ${contactForm.name}
Email: ${contactForm.email}

Message:
${contactForm.message}
      `);
      
      const mailtoLink = `mailto:smkhalid1998@gmail.com?subject=${subject}&body=${body}`;
      window.open(mailtoLink, '_blank');
      
      setSubmitStatus('success');
      setContactForm({ name: '', email: '', message: '' });
    } catch (error) {
      setSubmitStatus('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-[#a51515] text-white p-4">
        <div className="max-w-4xl mx-auto flex items-center">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center text-white hover:text-yellow-300 transition-colors mr-4"
          >
            <FaArrowLeft className="mr-2" />
            Back
          </button>
          <div className="flex items-center">
            <img src="/Group 27.png" alt="ReadSmart Logo" className="h-8 mr-3" />
            <h1 className="text-2xl font-bold">ReadSmart Help</h1>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-6">
        {/* Welcome Section */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Welcome to ReadSmart!</h2>
          <p className="text-gray-600 leading-relaxed">
            ReadSmart is designed to help you read research papers more effectively. Our platform provides 
            structured reading instructions, note-taking tools, and comprehension quizzes to enhance your 
            learning experience.
          </p>
        </div>

        {/* Features Overview */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-xl font-semibold text-gray-800 mb-3">📚 Reading Tools</h3>
            <ul className="space-y-2 text-gray-600">
              <li><strong>PDF Viewer:</strong> Read research papers in an embedded viewer</li>
              <li><strong>Reading Timer:</strong> Track your reading time and progress</li>
              <li><strong>Structured Instructions:</strong> Step-by-step guidance for effective reading</li>
              <li><strong>Progress Tracking:</strong> Monitor your completion of reading sections</li>
            </ul>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-xl font-semibold text-gray-800 mb-3">📝 Learning Features</h3>
            <ul className="space-y-2 text-gray-600">
              <li><strong>Note Taking:</strong> Add and save notes as you read</li>
              <li><strong>Reference Tracking:</strong> Keep track of citations (Literature Review mode)</li>
              <li><strong>Comprehension Quizzes:</strong> Test your understanding after reading</li>
              <li><strong>Results Analysis:</strong> Review your quiz performance and skills</li>
            </ul>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-xl font-semibold text-gray-800 mb-3">🛠️ Integrated Tools</h3>
            <ul className="space-y-2 text-gray-600">
              <li><strong>Google Translate:</strong> Translate text when reading international papers</li>
              <li><strong>ChatGPT:</strong> Get AI assistance for understanding complex concepts</li>
              <li><strong>Google Scholar:</strong> Search for related academic papers and citations</li>
              <li><strong>Print Function:</strong> Print the current page for offline reading</li>
            </ul>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-xl font-semibold text-gray-800 mb-3">🎯 Learning Modes</h3>
            <ul className="space-y-2 text-gray-600">
              <li><strong>Explore New Topic:</strong> Learn about unfamiliar research areas</li>
              <li><strong>Literature Review:</strong> Systematic review with reference tracking</li>
              <li><strong>Multiple Levels:</strong> Beginner and advanced reading approaches</li>
              <li><strong>Topic Focus:</strong> Specialized content for specific research domains</li>
            </ul>
          </div>
        </div>

        {/* Getting Started */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <h3 className="text-xl font-semibold text-gray-800 mb-3">🚀 Getting Started</h3>
          <ol className="list-decimal list-inside space-y-2 text-gray-600">
            <li>Choose your research topic from the homepage</li>
            <li>Select your reading goal (Explore New Topic or Literature Review)</li>
            <li>Pick your experience level (Beginner or Advanced)</li>
            <li>Follow the guided tour to learn about all features</li>
            <li>Click "Start Reading" to begin your structured reading session</li>
            <li>Use the sidebar tools to enhance your reading experience</li>
            <li>Complete the quiz to test your comprehension</li>
          </ol>
        </div>

        {/* FAQ */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <h3 className="text-xl font-semibold text-gray-800 mb-3">❓ Frequently Asked Questions</h3>
          <div className="space-y-4">
            <div>
              <h4 className="font-medium text-gray-800">How do I restart the guided tour?</h4>
              <p className="text-gray-600">Click the "About" button in the sidebar and select "Restart Tour"</p>
            </div>
            <div>
              <h4 className="font-medium text-gray-800">Are my notes saved automatically?</h4>
              <p className="text-gray-600">Yes, notes are saved locally and will persist across sessions</p>
            </div>
            <div>
              <h4 className="font-medium text-gray-800">Can I print the research paper?</h4>
              <p className="text-gray-600">Yes, use the Print tool in the sidebar to print the current page</p>
            </div>
            <div>
              <h4 className="font-medium text-gray-800">What browsers are supported?</h4>
              <p className="text-gray-600">ReadSmart works best on modern browsers like Chrome, Firefox, Safari, and Edge</p>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-xl font-semibold text-gray-800 mb-3">📧 Need More Help?</h3>
          <p className="text-gray-600 mb-4">
            Can't find what you're looking for? Reach out to us and we'll be happy to help!
          </p>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <FaUser className="inline mr-1" />
                Your Name
              </label>
              <input
                type="text"
                required
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#a51515] focus:border-transparent"
                value={contactForm.name}
                onChange={(e) => setContactForm({...contactForm, name: e.target.value})}
                placeholder="Enter your name"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <FaEnvelope className="inline mr-1" />
                Your Email
              </label>
              <input
                type="email"
                required
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#a51515] focus:border-transparent"
                value={contactForm.email}
                onChange={(e) => setContactForm({...contactForm, email: e.target.value})}
                placeholder="Enter your email"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <FaComment className="inline mr-1" />
                Your Message
              </label>
              <textarea
                required
                rows={4}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#a51515] focus:border-transparent"
                value={contactForm.message}
                onChange={(e) => setContactForm({...contactForm, message: e.target.value})}
                placeholder="Describe your question or issue..."
              />
            </div>
            
            <button
              type="submit"
              disabled={isSubmitting}
              className="bg-[#a51515] text-white px-6 py-2 rounded-md hover:bg-[#8b1010] transition-colors disabled:opacity-50"
            >
              {isSubmitting ? 'Sending...' : 'Send Message'}
            </button>
            
            {submitStatus === 'success' && (
              <p className="text-green-600 text-sm">Message prepared! Your email client should open.</p>
            )}
            {submitStatus === 'error' && (
              <p className="text-red-600 text-sm">Please try again or email us directly at smkhalid1998@gmail.com</p>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
