import React, { useState, useEffect } from 'react';

interface TourStep {
  target: string;
  title: string;
  content: string;
  position: 'top' | 'bottom' | 'left' | 'right';
}

interface GuidedTourProps {
  isVisible: boolean;
  onComplete: () => void;
  onSkip: () => void;
}

const tourSteps: TourStep[] = [
  {
    target: '.left-sidebar',
    title: 'Welcome to ReadSmart! 👋',
    content: 'This sidebar shows your current topic, goal, and level. Let\'s explore all the tools available to enhance your reading experience!',
    position: 'right'
  },
  {
    target: '.pdf-container',
    title: 'Research Paper Area 📄',
    content: 'This is where you\'ll read the research paper. The paper will load automatically based on your selected topic and goal.',
    position: 'left'
  },
  {
    target: '.instructions-panel',
    title: 'Reading Instructions �',
    content: 'Follow these step-by-step instructions to guide your reading. Each section has specific tasks to help you understand the paper better. Click "Start Reading" to begin!',
    position: 'left'
  },
  {
    target: '[data-tour="translate"]',
    title: 'Google Translate 🌐',
    content: 'Click this tool to open Google Translate in a new tab. Perfect for translating text when reading international research papers.',
    position: 'right'
  },
  {
    target: '[data-tour="chatgpt"]',
    title: 'ChatGPT AI Assistant 🤖',
    content: 'Get AI assistance for understanding complex concepts. This opens ChatGPT in a new tab where you can ask questions about the paper.',
    position: 'right'
  },
  {
    target: '[data-tour="scholar"]',
    title: 'Google Scholar �',
    content: 'Search for related academic papers and citations. This opens Google Scholar to help you find more research on your topic.',
    position: 'right'
  },
  {
    target: '[data-tour="print"]',
    title: 'Print Function 🖨️',
    content: 'Print the current page for offline reading. Useful when you want to take physical notes or read away from your computer.',
    position: 'right'
  },
  {
    target: '[data-tour="notes-tool"]',
    title: 'Notes Tool 📝',
    content: 'Click this to add notes as you read. Your notes are saved automatically and will appear at the bottom of the page.',
    position: 'right'
  },
  {
    target: '[data-tour="references"]',
    title: 'References Tracker 📚',
    content: 'Keep track of important papers and citations you encounter while reading. This tool is especially useful in Literature Review mode.',
    position: 'right'
  },
  {
    target: '[data-tour="timer"]',
    title: 'Reading Timer ⏱️',
    content: 'Track how long you spend reading. This helps you monitor your learning progress and develop good reading habits.',
    position: 'top'
  },
  {
    target: '[data-tour="notes"]',
    title: 'Notes Display 📝',
    content: 'Your notes will appear here as you add them using the Notes tool in the sidebar. They\'re saved automatically and persist across sessions!',
    position: 'top'
  }
];

export default function GuidedTour({ isVisible, onComplete, onSkip }: GuidedTourProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [tooltipPosition, setTooltipPosition] = useState({ top: 0, left: 0 });

  useEffect(() => {
    if (isVisible && currentStep < tourSteps.length) {
      const targetElement = document.querySelector(tourSteps[currentStep].target);
      if (targetElement) {
        const rect = targetElement.getBoundingClientRect();
        const position = tourSteps[currentStep].position;
        
        let top = 0;
        let left = 0;
        
        // Get viewport dimensions
        const viewportWidth = window.innerWidth;
        const viewportHeight = window.innerHeight;
        const tooltipWidth = 288; // w-72 is 288px (thinner)
        const tooltipHeight = 350; // taller estimated height for content
        
        switch (position) {
          case 'right':
            top = rect.top + rect.height / 2;
            left = rect.right + 20;
            // If tooltip would go off right edge, position it to the left instead
            if (left + tooltipWidth > viewportWidth) {
              left = rect.left - tooltipWidth - 20;
            }
            break;
          case 'left':
            top = rect.top + rect.height / 2;
            left = rect.left - tooltipWidth - 20;
            // If tooltip would go off left edge, position it to the right instead
            if (left < 0) {
              left = rect.right + 20;
            }
            break;
          case 'top':
            top = rect.top - tooltipHeight - 20;
            left = rect.left + rect.width / 2;
            // If tooltip would go off top, position it below instead
            if (top < 0) {
              top = rect.bottom + 20;
            }
            break;
          case 'bottom':
            top = rect.bottom + 20;
            left = rect.left + rect.width / 2;
            // If tooltip would go off bottom, position it above instead
            if (top + tooltipHeight > viewportHeight) {
              top = rect.top - tooltipHeight - 20;
            }
            break;
        }
        
        // Ensure tooltip stays within horizontal bounds
        left = Math.max(20, Math.min(viewportWidth - tooltipWidth - 20, left));
        // Ensure tooltip stays within vertical bounds
        top = Math.max(20, Math.min(viewportHeight - tooltipHeight - 20, top));
        
        setTooltipPosition({ top, left });
        
        // Highlight the target element
        targetElement.classList.add('tour-highlight');
        
        // Scroll to the element if needed
        targetElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else {
        // If element doesn't exist, skip to next step
        console.log(`Tour element not found: ${tourSteps[currentStep].target}, skipping...`);
        if (currentStep < tourSteps.length - 1) {
          setCurrentStep(currentStep + 1);
        } else {
          onComplete();
        }
      }
    }
    
    return () => {
      // Remove highlights from all elements
      document.querySelectorAll('.tour-highlight').forEach(el => {
        el.classList.remove('tour-highlight');
      });
    };
  }, [currentStep, isVisible, onComplete]);

  if (!isVisible || currentStep >= tourSteps.length) {
    return null;
  }

  const currentTourStep = tourSteps[currentStep];
  
  // Check if the target element exists before showing the tooltip
  const targetElement = document.querySelector(currentTourStep.target);
  if (!targetElement) {
    return null;
  }

  const handleNext = () => {
    if (currentStep < tourSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onComplete();
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSkip = () => {
    onSkip();
  };

  return (
    <>
      {/* Overlay - Less intrusive */}
      <div className="fixed inset-0 bg-black bg-opacity-30 z-[1000] pointer-events-none" />
      
      {/* Tooltip */}
      <div
        className="fixed z-[1001] bg-white rounded-lg shadow-xl border p-6 w-72 max-w-[80vw]"
        style={{
          top: tooltipPosition.top,
          left: tooltipPosition.left,
          maxHeight: '80vh',
          minHeight: '300px',
          overflow: 'auto'
        }}
      >
        {/* Arrow */}
        <div
          className={`absolute w-3 h-3 bg-white border transform rotate-45 ${
            currentTourStep.position === 'right' ? '-left-1.5 top-1/2 -translate-y-1/2 border-r-0 border-b-0' :
            currentTourStep.position === 'left' ? '-right-1.5 top-1/2 -translate-y-1/2 border-l-0 border-t-0' :
            currentTourStep.position === 'bottom' ? 'left-1/2 -top-1.5 -translate-x-1/2 border-b-0 border-r-0' :
            'left-1/2 -bottom-1.5 -translate-x-1/2 border-t-0 border-l-0'
          }`}
        />
        
        <div className="mb-3">
          <h3 className="text-lg font-bold text-gray-800 mb-2">{currentTourStep.title}</h3>
          <p className="text-sm text-gray-600">{currentTourStep.content}</p>
        </div>
        
        <div className="flex flex-col space-y-3">
          <div className="flex justify-center">
            <span className="text-xs text-gray-500">
              {currentStep + 1} of {tourSteps.length}
            </span>
          </div>
          
          <div className="flex flex-col space-y-2">
            <button
              onClick={handleNext}
              className="w-full px-4 py-2 text-sm bg-black text-white rounded hover:bg-gray-800 transition-colors"
            >
              {currentStep === tourSteps.length - 1 ? 'Finish Tour' : 'Next'}
            </button>
            
            {currentStep > 0 && (
              <button
                onClick={handlePrevious}
                className="w-full px-4 py-2 text-sm bg-gray-200 text-gray-700 rounded hover:bg-gray-300 transition-colors"
              >
                Previous
              </button>
            )}
            
            <button
              onClick={handleSkip}
              className="w-full px-3 py-1 text-sm text-gray-600 hover:text-gray-800 transition-colors border border-gray-300 rounded"
            >
              Skip Tour
            </button>
          </div>
        </div>
      </div>
      
      <style>{`
        .tour-highlight {
          position: relative;
          z-index: 1002;
          box-shadow: 0 0 0 2px rgba(165, 21, 21, 0.6), 0 0 0 4px rgba(165, 21, 21, 0.3);
          border-radius: 4px;
          animation: pulse-highlight 2s infinite;
        }
        
        @keyframes pulse-highlight {
          0%, 100% {
            box-shadow: 0 0 0 2px rgba(165, 21, 21, 0.6), 0 0 0 4px rgba(165, 21, 21, 0.3);
          }
          50% {
            box-shadow: 0 0 0 2px rgba(165, 21, 21, 0.8), 0 0 0 6px rgba(165, 21, 21, 0.2);
          }
        }
      `}</style>
    </>
  );
}
