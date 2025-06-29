import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { 
  FaFileAlt, 
  FaHome, 
  FaSearch, 
  FaPrint, 
  FaLanguage, 
  FaRobot, 
  FaInfoCircle,
  FaQuoteRight
} from "react-icons/fa";
import GuidedTour from "./GuidedTour";

// Define interfaces for dynamic content
interface SectionData {
  start_page: number;
  end_page: number;
  read_instructions_bullets: string[] | string[][];
}

interface InstructionData {
  pdf_path: string;
  title: string;
  total_pages: number;
  sections: {
    [key: string]: SectionData;
  };
}

// Helper function to format text with bold
const formatTextWithBold = (text: string): React.ReactNode => {
  if (!text.includes('**') && !text.includes('*')) return text;
  
  // First handle double asterisks (**text**)
  let parts = text.split(/(\*\*.*?\*\*)/g);
  let processedParts = parts.map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      // Remove the ** markers and wrap the text in a strong tag
      const boldText = part.substring(2, part.length - 2);
      return <strong key={`double-${index}`}>{boldText}</strong>;
    }
    return part;
  });
  
  // Then handle single asterisks (*text*) in the remaining text parts
  const finalParts: React.ReactNode[] = [];
  processedParts.forEach((part, partIndex) => {
    if (typeof part === 'string' && part.includes('*')) {
      // Split by single asterisks, but avoid splitting already processed double asterisks
      const singleParts = part.split(/(\*[^*]+?\*)/g);
      singleParts.forEach((singlePart, singleIndex) => {
        if (singlePart.startsWith('*') && singlePart.endsWith('*') && singlePart.length > 2) {
          const boldText = singlePart.substring(1, singlePart.length - 1);
          finalParts.push(<strong key={`single-${partIndex}-${singleIndex}`}>{boldText}</strong>);
        } else if (singlePart) {
          finalParts.push(singlePart);
        }
      });
    } else {
      finalParts.push(part);
    }
  });
  
  return finalParts.length > 1 ? finalParts : finalParts[0] || text;
};

// Format time in HH:MM:SS
const formatTime = (seconds: number): string => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

// Helper function to get user-friendly topic name
const getTopicName = (topicCode: string): string => {
  switch (topicCode) {
    case 'srl':
      return 'Self-Regulated Learning';
    case 'mcl':
      return 'Metacognitive Learning';
    default:
      return topicCode.charAt(0).toUpperCase() + topicCode.slice(1);
  }
};

// Helper function to get user-friendly goal name
const getGoalName = (goalCode: string): string => {
  switch (goalCode) {
    case 'explore':
      return 'Explore a New Topic';
    case 'literature':
      return 'Literature Review';
    default:
      return goalCode.charAt(0).toUpperCase() + goalCode.slice(1);
  }
};

export default function ReadingPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [params, setParams] = useState({
    topic: "",
    goal: "",
    level: ""
  });
  
  // Dynamic instruction data
  const [instructionData, setInstructionData] = useState<InstructionData | null>(null);
  const [currentSectionKey, setCurrentSectionKey] = useState<string>("");
  const [currentSectionPartIndex, setCurrentSectionPartIndex] = useState<number>(0);
  const [completedSections, setCompletedSections] = useState<{[key: string]: boolean}>({});
  const [pdfPath, setPdfPath] = useState<string>("/sample-research-paper.pdf");
  
  // Note taking functionality
  const [showNoteModal, setShowNoteModal] = useState<boolean>(false);
  const [noteText, setNoteText] = useState<string>("");
  const [notes, setNotes] = useState<string[]>([]);
  const [notesCollapsed, setNotesCollapsed] = useState<boolean>(false);
  
  // Reading timer state
  const [readingTime, setReadingTime] = useState<number>(0);
  const [isTimerActive, setIsTimerActive] = useState<boolean>(false);
  
  // Instruction visibility state
  const [showInstructions, setShowInstructions] = useState<boolean>(false);
  
  // References tracking functionality
  const [showReferencesModal, setShowReferencesModal] = useState<boolean>(false);
  const [references, setReferences] = useState<{paper: string, author: string, year: string}[]>([]);
  const [newReference, setNewReference] = useState<{paper: string, author: string, year: string}>({
    paper: "", author: "", year: ""
  });

  // Guided tour state
  const [showGuidedTour, setShowGuidedTour] = useState<boolean>(false);

  // Function to toggle note modal visibility
  const toggleNoteModal = () => {
    setShowNoteModal(prev => !prev);
  };
  
  // Function to handle note modal submission
  const handleNoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addNote(noteText);
  };
  
  // Function to toggle references modal visibility
  const toggleReferencesModal = () => {
    setShowReferencesModal(prev => !prev);
  };

  // Add reference function
  const addReference = () => {
    if (newReference.paper.trim()) {
      const updatedReferences = [...references, {...newReference}];
      setReferences(updatedReferences);
      localStorage.setItem(
        `reading-references-${params.topic}-${params.goal}-${params.level}`,
        JSON.stringify(updatedReferences)
      );
      setNewReference({paper: "", author: "", year: ""});
    }
  };

  // Function to add a new note
  const addNote = (note: string) => {
    if (note.trim()) {
      const updatedNotes = [...notes, note.trim()];
      setNotes(updatedNotes);
      localStorage.setItem(
        `reading-notes-${params.topic}-${params.goal}-${params.level}`,
        JSON.stringify(updatedNotes)
      );
    }
    setNoteText("");
    setShowNoteModal(false);
  };

  // Load instruction data based on parameters
  const loadInstructionData = async (topic: string, goal: string, level: string) => {
    try {
      // Map parameter values to file naming convention
      const topicMap: {[key: string]: string} = {
        'srl': '1',  // Self-Regulated Learning
        '1': '1'
      };
      
      const goalMap: {[key: string]: string} = {
        'literature': '1',  // Conduct a Literature Review
        'explore': '2',     // Explore a New Topic
        '1': '1',
        '2': '2'
      };
      
      const levelMap: {[key: string]: string} = {
        '1': '1',
        '2': '2'
      };
      
      const topicNum = topicMap[topic.toLowerCase()] || topic;
      const goalNum = goalMap[goal.toLowerCase()] || goal;
      const levelNum = levelMap[level.toLowerCase()] || level;
      
      const fileName = `topic${topicNum}_purpose${goalNum}_level${levelNum}.json`;
      console.log('Attempting to fetch:', fileName);
      
      const response = await fetch(`/data/reading_information_instruction/${fileName}`);
      if (response.ok) {
        const data: InstructionData = await response.json();
        console.log('Loaded instruction data:', data);
        console.log('Setting PDF path to:', data.pdf_path);
        setInstructionData(data);
        setPdfPath(data.pdf_path);
        
        // Initialize first section
        const sectionKeys = Object.keys(data.sections);
        if (sectionKeys.length > 0) {
          setCurrentSectionKey(sectionKeys[0]);
        }
      } else {
        console.error(`Failed to load ${fileName}: ${response.status} ${response.statusText}`);
        setInstructionData(null);
      }
    } catch (error) {
      console.error('Error loading instruction data:', error);
      setInstructionData(null);
    }
  };

  // Get current section data
  const getCurrentSection = (): SectionData | null => {
    if (!instructionData || !currentSectionKey) return null;
    return instructionData.sections[currentSectionKey] || null;
  };

  // Get current instructions based on section and part
  const getCurrentInstructions = (): string[] => {
    const section = getCurrentSection();
    if (!section) return [];
    
    const bullets = section.read_instructions_bullets;
    if (Array.isArray(bullets[0])) {
      // Multi-part instructions
      return (bullets as string[][])[currentSectionPartIndex] || [];
    } else {
      // Single-part instructions
      return bullets as string[];
    }
  };

  // Handle navigation to next instruction/section
  const handleNext = () => {
    const section = getCurrentSection();
    if (!section || !instructionData) return;
    
    const bullets = section.read_instructions_bullets;
    
    if (Array.isArray(bullets[0])) {
      // Multi-part instructions
      const totalParts = (bullets as string[][]).length;
      if (currentSectionPartIndex < totalParts - 1) {
        setCurrentSectionPartIndex(prev => prev + 1);
      } else {
        // Move to next section or finish
        finishSection();
      }
    } else {
      // Single-part instructions - finish section
      finishSection();
    }
  };

  // Handle navigation to previous instruction/section
  const handlePrevious = () => {
    if (currentSectionPartIndex > 0) {
      setCurrentSectionPartIndex(prev => prev - 1);
    } else {
      // Go to previous section
      const sectionKeys = Object.keys(instructionData?.sections || {});
      const currentIndex = sectionKeys.indexOf(currentSectionKey);
      if (currentIndex > 0) {
        const prevSectionKey = sectionKeys[currentIndex - 1];
        setCurrentSectionKey(prevSectionKey);
        
        // Set to last part of previous section
        const prevSection = instructionData?.sections[prevSectionKey];
        if (prevSection && Array.isArray(prevSection.read_instructions_bullets[0])) {
          const totalParts = (prevSection.read_instructions_bullets as string[][]).length;
          setCurrentSectionPartIndex(totalParts - 1);
        } else {
          setCurrentSectionPartIndex(0);
        }
      }
    }
  };

  // Finish current section and move to next
  const finishSection = () => {
    // Mark current section as completed
    setCompletedSections(prev => ({
      ...prev,
      [currentSectionKey]: true
    }));
    
    // Move to next section
    if (instructionData) {
      const sectionKeys = Object.keys(instructionData.sections);
      const currentIndex = sectionKeys.indexOf(currentSectionKey);
      if (currentIndex < sectionKeys.length - 1) {
        setCurrentSectionKey(sectionKeys[currentIndex + 1]);
        setCurrentSectionPartIndex(0);
      } else {
        // All sections completed - hide instructions to show congratulations
        setShowInstructions(false);
      }
    }
  };

  // Toggle section in progress list
  const toggleSection = (sectionKey: string) => {
    setCurrentSectionKey(sectionKey);
    setCurrentSectionPartIndex(0);
    setShowInstructions(true);
  };

  // Start reading function
  const startReading = () => {
    setShowInstructions(true);
    setIsTimerActive(true);
  };

  // Parse URL parameters
  useEffect(() => {
    const urlParams = new URLSearchParams(location.search);
    const topic = urlParams.get('topic') || '';
    const goal = urlParams.get('goal') || '';
    const level = urlParams.get('level') || '';
    
    setParams({ topic, goal, level });
    
    if (topic && goal && level) {
      loadInstructionData(topic, goal, level);
    }
  }, [location]);

  // Load notes from localStorage on mount
  useEffect(() => {
    const savedNotes = localStorage.getItem(`reading-notes-${params.topic}-${params.goal}-${params.level}`);
    if (savedNotes) {
      try {
        const parsedNotes = JSON.parse(savedNotes);
        if (Array.isArray(parsedNotes)) {
          setNotes(parsedNotes);
        }
      } catch (error) {
        console.error('Error parsing saved notes:', error);
      }
    }
  }, [params.topic, params.goal, params.level]);

  // Load references from localStorage on mount
  useEffect(() => {
    const savedReferences = localStorage.getItem(`reading-references-${params.topic}-${params.goal}-${params.level}`);
    if (savedReferences) {
      try {
        const parsedReferences = JSON.parse(savedReferences);
        if (Array.isArray(parsedReferences)) {
          setReferences(parsedReferences);
        }
      } catch (error) {
        console.error('Error parsing saved references:', error);
      }
    }
  }, [params.topic, params.goal, params.level]);

  // Reading timer effect
  useEffect(() => {
    let interval: number;
    if (isTimerActive) {
      interval = setInterval(() => {
        setReadingTime(prev => prev + 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isTimerActive]);

  // Stop timer when all sections are completed
  useEffect(() => {
    const allSectionsCompleted = instructionData && 
      Object.keys(instructionData.sections).length > 0 && 
      Object.keys(instructionData.sections).every(key => completedSections[key]);
    
    if (allSectionsCompleted && isTimerActive) {
      setIsTimerActive(false);
    }
  }, [completedSections, instructionData, isTimerActive]);

  // Check if guided tour should be shown for first-time users
  useEffect(() => {
    const hasSeenTour = localStorage.getItem('readsmart-guided-tour-seen');
    if (!hasSeenTour && params.topic && params.goal && params.level && instructionData) {
      // Show the tour after a short delay to let the page load completely
      const timer = setTimeout(() => {
        setShowGuidedTour(true);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [params.topic, params.goal, params.level, instructionData]);

  // Guided tour handlers
  const handleTourComplete = () => {
    setShowGuidedTour(false);
    localStorage.setItem('readsmart-guided-tour-seen', 'true');
  };

  const handleTourSkip = () => {
    setShowGuidedTour(false);
    localStorage.setItem('readsmart-guided-tour-seen', 'true');
  };

  return (
    <div className="fixed inset-0 flex bg-white" style={{ overflow: 'hidden' }}>
      {/* Left Sidebar - Fixed width that won't shrink */}
      <div 
        className="w-56 flex flex-col h-full bg-[#a51515] text-white font-sans overflow-y-auto left-sidebar" 
        style={{ minWidth: "224px", maxWidth: "224px" }}
      >
        {/* Logo - updated with new image */}
        <div className="flex items-center px-3 pt-4 pb-2">
          <img src="/Group 27.png" alt="ReadSmart Logo" className="h-8 mr-1" />
        </div>
        
        {/* Topic and Goal info */}
        {params.topic && params.goal && (
          <div className="px-4 py-2 border-t border-white/30">
            <div className="text-sm opacity-80">
              <span className="font-bold">Topic:</span> {(() => {
                if (params.topic.toLowerCase() === 'srl') return 'Self-Regulated Learning';
                return params.topic.charAt(0).toUpperCase() + params.topic.slice(1);
              })()}
            </div>
            <div className="text-sm opacity-80 mt-1">
              <span className="font-bold">Goal:</span> {(() => {
                if (params.goal.toLowerCase() === 'explore') return 'Explore a New Topic';
                if (params.goal.toLowerCase() === 'literature') return 'Conduct a Literature Review';
                return params.goal.charAt(0).toUpperCase() + params.goal.slice(1);
              })()}
            </div>
            <div className="text-sm opacity-80 mt-1">
              <span className="font-bold">Level:</span> {params.level.charAt(0).toUpperCase() + params.level.slice(1)}
            </div>
          </div>
        )}
        
        {/* Tools */}
        <div className="border-t border-white border-opacity-30 mt-2 pt-2 px-4 tools-section">
          <span className="uppercase text-xs font-bold opacity-80">Tools</span>
          <div className="grid grid-cols-4 gap-3 mt-3 mb-2">
            <div className="flex flex-col items-center">
              <FaHome 
                className="w-6 h-6 mx-auto cursor-pointer hover:text-yellow-300" 
                onClick={() => {
                  // Stop the reading timer
                  setIsTimerActive(false);
                  
                  // Clear notes when navigating home
                  setNotes([]);
                  localStorage.removeItem(`reading-notes-${params.topic}-${params.goal}-${params.level}`);
                  
                  // Clear references when navigating home
                  setReferences([]);
                  localStorage.removeItem(`reading-references-${params.topic}-${params.goal}-${params.level}`);
                  
                  navigate('/');
                }}
                title="Back to Homepage"
              />
              <span className="text-[10px] mt-1">Home</span>
            </div>
            
            <div className="flex flex-col items-center">
              <FaLanguage 
                className="w-6 h-6 mx-auto cursor-pointer hover:text-yellow-300" 
                onClick={() => window.open('https://translate.google.com/', '_blank')}
                title="Open Google Translate"
                data-tour="translate"
              />
              <span className="text-[10px] mt-1">Translate</span>
            </div>
            
            <div className="flex flex-col items-center">
              <FaRobot 
                className="w-6 h-6 mx-auto cursor-pointer hover:text-yellow-300" 
                onClick={() => window.open('https://chat.openai.com/', '_blank')}
                title="Open ChatGPT"
                data-tour="chatgpt"
              />
              <span className="text-[10px] mt-1">AI Chat</span>
            </div>
            
            <div className="flex flex-col items-center">
              <FaPrint 
                className="w-6 h-6 mx-auto cursor-pointer hover:text-yellow-300" 
                onClick={() => window.print()}
                title="Print Page"
                data-tour="print"
              />
              <span className="text-[10px] mt-1">Print</span>
            </div>
            
            <div className="flex flex-col items-center">
              <FaSearch 
                className="w-6 h-6 mx-auto cursor-pointer hover:text-yellow-300" 
                onClick={() => window.open('https://scholar.google.com/', '_blank')}
                title="Open Google Scholar"
                data-tour="scholar"
              />
              <span className="text-[10px] mt-1">Scholar</span>
            </div>
            
            <div className="flex flex-col items-center">
              <FaFileAlt 
                className="w-6 h-6 mx-auto cursor-pointer hover:text-yellow-300" 
                onClick={toggleNoteModal}
                title="Add Notes"
                data-tour="notes-tool"
              />
              <span className="text-[10px] mt-1">Notes</span>
            </div>
            
            <div className="flex flex-col items-center">
              <FaQuoteRight 
                className={`w-6 h-6 mx-auto ${params.goal === 'literature' ? 'cursor-pointer hover:text-yellow-300' : 'opacity-50 cursor-not-allowed'}`}
                onClick={() => {
                  if (params.goal === 'literature') {
                    toggleReferencesModal();
                  }
                }}
                title={params.goal === 'literature' ? "Track References" : "Only available in Literature Review mode"}
                data-tour="references"
              />
              <span className="text-[10px] mt-1">References</span>
            </div>
            
            <div className="flex flex-col items-center">
              <FaInfoCircle 
                className="w-6 h-6 mx-auto cursor-pointer hover:text-yellow-300" 
                onClick={() => {
                  // Show option to restart tour or go to help
                  const choice = window.confirm("ReadSmart v1.0\nHelps you read research papers more effectively.\n\nClick 'OK' to restart the guided tour, or 'Cancel' to go to the help page.");
                  if (choice) {
                    localStorage.removeItem('readsmart-guided-tour-seen');
                    setShowGuidedTour(true);
                  } else {
                    navigate('/help');
                  }
                }}
                title="About ReadSmart / Help"
              />
              <span className="text-[10px] mt-1">Help</span>
            </div>
          </div>
        </div>
        
        {/* Progress - Improved with custom scrollbar */}
        <div className="border-t border-white border-opacity-30 pt-2 pb-1 px-4 flex-1 overflow-hidden relative">
          <span className="uppercase text-xs font-bold opacity-80">Progress</span>
          {/* Translucent overlay with "Coming Soon" */}
          <div className="absolute inset-0 bg-[#a51515]/80 flex items-center justify-center z-20 backdrop-blur-sm">
            <div className="text-center">
              <p className="text-white font-bold text-xl">Coming Soon</p>
              <p className="text-white/70 text-sm">This feature is under development</p>
            </div>
          </div>
          <div className="relative mt-3 ml-4 h-full max-h-[calc(100%-1.5rem)] overflow-y-auto hide-scrollbar">
            {/* Vertical line */}
            <div className="absolute left-[-16px] top-2 w-1 h-[calc(100%-18px)] bg-white bg-opacity-30 z-0 rounded"></div>
            {/* Steps - Improved with hover effects and better visibility */}
            <ul className="relative z-10 flex flex-col gap-y-3 text-xs pb-4">
              {instructionData && Object.keys(instructionData.sections).map((sectionKey) => {
                const completed = completedSections[sectionKey];
                const isCurrent = sectionKey === currentSectionKey;
                return (
                  <li key={sectionKey} className="flex items-center relative">
                    {/* Improved dot with animation */}
                    <div
                      className={`w-3 h-3 rounded-full border-2 flex-shrink-0
                      ${completed ? 'bg-white border-white' : 
                        isCurrent ? 'bg-yellow-400 border-yellow-400 animate-pulse' : 'bg-[#a51515] border-white'}
                      absolute -left-4 top-1/2 -translate-y-1/2 transition-colors duration-300`}
                    ></div>
                    {/* Label - improved hover and active states */}
                    <button
                      onClick={() => toggleSection(sectionKey)}
                      className={`
                        text-left pl-2 text-xs transition duration-200
                        ${completed ? "font-bold text-white" : 
                          isCurrent ? "font-semibold text-yellow-200" : "italic text-white/70"}
                        hover:text-yellow-200 hover:translate-x-0.5 active:translate-y-0.5
                      `}
                      style={{ minWidth: "100px" }}
                    >
                      {sectionKey.charAt(0).toUpperCase() + sectionKey.slice(1)}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
        
        {/* Bottom Buttons - Only keeping Help */}
        <div className="px-4 pb-4 pt-2 mt-auto space-y-3 border-t border-white/30 bg-[#a51515] sticky bottom-0 left-0 shadow-lg buttons-container">
          <button className="flex items-center gap-2 text-white text-sm opacity-90 hover:opacity-100 hover:translate-x-0.5 transition-all duration-200 bg-[#a51515]" style={{ backgroundColor: '#a51515', color: 'white' }}>
            <span role="img" aria-label="help" className="text-base">❓</span>
            <span>Help</span>
          </button>
        </div>
      </div>

      {/* Main PDF Area - Simple embedded PDF */}
      <div 
        className="flex-1 flex flex-col h-full relative bg-gray-50 pdf-container"
      >
        {/* Simple PDF Embed */}
        <div className="flex-1 h-full w-full p-4">
          <embed
            src={`${pdfPath}#zoom=100&view=FitH`}
            type="application/pdf"
            width="100%"
            height="100%"
            className="border rounded shadow-lg"
            style={{ zoom: 1 }}
          />
        </div>

        {/* Reading time and notes display at bottom */}
        <div className="p-3 bg-white border-t">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600" data-tour="timer">Reading Time: {formatTime(readingTime)}</span>
            
            {/* Notes display - Always show the notes area for tour */}
            <div className="relative" data-tour="notes">
              {notes.length > 0 ? (
                <>
                  <button 
                    onClick={() => setNotesCollapsed(!notesCollapsed)}
                    className="flex items-center text-sm text-white font-medium bg-[#a51515] px-3 py-1.5 rounded hover:bg-[#8b1010] shadow-md"
                  >
                    <span>Notes ({notes.length})</span>
                    <span className="ml-1">{notesCollapsed ? '▼' : '▲'}</span>
                  </button>
                  
                  {!notesCollapsed && (
                    <div className="absolute bottom-full right-0 mb-1 bg-white rounded-lg shadow-lg w-80 max-h-48 overflow-y-auto border">
                      <div className="p-2">
                        {notes.map((note, index) => (
                          <div key={index} className="p-2 border-b text-sm mb-2 bg-gray-50 rounded shadow-sm text-black">
                            {note}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="text-sm text-gray-500">
                  No notes yet - click the Notes tool to add some!
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Right Sidebar - Fixed width that won't shrink */}
      <div 
        className="w-96 flex flex-col h-full bg-gray-100 border-l instructions-panel"
        style={{ minWidth: "384px", maxWidth: "384px" }}
      >
        {/* Instructions header - ensure it doesn't shrink */}
        <div 
          className="bg-[#a51515] text-white p-4 w-full flex-shrink-0" 
          style={{ 
            minWidth: "384px !important", 
            width: "384px !important",
            maxWidth: "384px !important",
            boxSizing: "border-box"
          }}
        >
          <h3 className="font-bold text-lg">Instructions</h3>
        </div>
        
        {/* Instructions content - ensure it doesn't shrink */}
        <div 
          className="flex-1 min-h-0 overflow-y-auto p-4 space-y-3 w-full flex-shrink-0" 
          style={{ 
            minWidth: "384px !important", 
            width: "384px !important",
            maxWidth: "384px !important",
            boxSizing: "border-box"
          }}
        >
          {instructionData ? (
            <>
              {showInstructions ? (
                /* Current Section Display - Shown after clicking Start Reading */
                <div 
                  className="p-4 bg-white rounded-lg shadow-sm mx-auto flex-shrink-0" 
                  style={{
                    width: '360px !important', 
                    minWidth: '360px !important',
                    maxWidth: '360px !important',
                    boxSizing: 'border-box'
                  }}
                >
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-black">
                      {currentSectionKey.charAt(0).toUpperCase() + currentSectionKey.slice(1)}
                      {(() => {
                        const section = getCurrentSection();
                        if (section && Array.isArray(section.read_instructions_bullets[0])) {
                          const totalParts = (section.read_instructions_bullets as string[][]).length;
                          return ` (${currentSectionPartIndex + 1}/${totalParts})`;
                        }
                        return '';
                      })()}
                    </h4>
                    <div className="flex">
                      {(() => {
                        const section = getCurrentSection();
                        if (section && Array.isArray(section.read_instructions_bullets[0])) {
                          const totalParts = (section.read_instructions_bullets as string[][]).length;
                          return Array.from({ length: totalParts }, (_, i) => (
                            <div
                              key={i}
                              className={`w-2 h-2 rounded-full mx-0.5 ${
                                i === currentSectionPartIndex ? 'bg-red-600' : 'bg-gray-300'
                              }`}
                            ></div>
                          ));
                        }
                        return null;
                      })()}
                    </div>
                  </div>
                  <ul className="text-sm space-y-3 text-black">
                    {getCurrentInstructions().map((instruction, index) => (
                      <li key={index} className="flex">
                        <span className="mr-2">•</span>
                        <span>{formatTextWithBold(instruction)}</span>
                      </li>
                    ))}
                  </ul>
                  
                  {/* Navigation buttons inside the instruction prompt */}
                  <div className="mt-6 flex gap-2">
                    {/* Only show Back button if not on the first instruction of the first section */}
                    {(() => {
                      const sectionKeys = Object.keys(instructionData.sections);
                      const currentIndex = sectionKeys.indexOf(currentSectionKey);
                      const isFirstSection = currentIndex === 0;
                      const isFirstPart = currentSectionPartIndex === 0;
                      
                      if (isFirstSection && isFirstPart) {
                        return <div className="w-1/3"></div>; // Empty spacer for alignment
                      } else {
                        return (
                          <button 
                            onClick={handlePrevious}
                            className="flex-1 px-4 py-1 border border-black bg-black text-white font-medium rounded text-base hover:bg-gray-800 transition-colors"
                          >
                            Back
                          </button>
                        );
                      }
                    })()}
                    
                    {/* Next/Finish button */}
                    <button 
                      onClick={handleNext}
                      className="flex-1 px-4 py-1 border border-black bg-black text-white font-medium rounded text-base hover:bg-gray-800 transition-colors"
                    >
                      {(() => {
                        const section = getCurrentSection();
                        const sectionKeys = Object.keys(instructionData.sections);
                        const currentIndex = sectionKeys.indexOf(currentSectionKey);
                        const isLastSection = currentIndex === sectionKeys.length - 1;
                        
                        if (section && Array.isArray(section.read_instructions_bullets[0])) {
                          const totalParts = (section.read_instructions_bullets as string[][]).length;
                          const isLastPart = currentSectionPartIndex === totalParts - 1;
                          
                          if (isLastPart) {
                            return "Finish Section";
                          } else {
                            return "Next";
                          }
                        } else {
                          return "Finish Section";
                        }
                      })()}
                    </button>
                  </div>
                </div>
              ) : (
                /* Show either start reading or congratulations based on completed sections */
                (() => {
                  const allSectionsCompleted = instructionData && 
                    Object.keys(instructionData.sections).length > 0 && 
                    Object.keys(instructionData.sections).every(key => completedSections[key]);
                    
                  if (allSectionsCompleted) {
                    // Congratulations screen after completing all sections
                    return (
                      <div className="flex flex-col items-center justify-center h-full text-center p-4">
                        <h3 className="text-lg font-bold text-gray-800 mb-2">Congratulations!</h3>
                        <p className="text-sm text-gray-600 mb-3">
                          You've completed all reading sections for {getTopicName(params.topic)} - {getGoalName(params.goal)} (Level {params.level})!
                        </p>
                        <p className="text-sm text-gray-600 mb-3">
                          <strong>Reading Time:</strong> {formatTime(readingTime)}
                        </p>
                        <p className="text-sm text-gray-600 mb-6">
                          You are now ready to test your knowledge with a quiz.
                        </p>
                        <div className="w-full flex justify-center space-x-4">
                          <button 
                            onClick={() => {
                              // Reset to beginning of instructions
                              if (instructionData && Object.keys(instructionData.sections).length > 0) {
                                setCurrentSectionKey(Object.keys(instructionData.sections)[0]);
                                setCurrentSectionPartIndex(0);
                                setShowInstructions(true);
                              }
                            }}
                            className="px-4 py-1 border border-black bg-black text-white font-medium rounded text-base hover:bg-gray-800 transition-colors"
                            style={{minWidth: '120px'}}
                          >
                            Review Instructions
                          </button>                          <button
                            onClick={() => {
                              // Stop the reading timer
                              setIsTimerActive(false);
                              
                              // Clear notes when navigating to quiz
                              setNotes([]);
                              localStorage.removeItem(`reading-notes-${params.topic}-${params.goal}-${params.level}`);
                              
                              // Clear references when navigating to quiz
                              setReferences([]);
                              localStorage.removeItem(`reading-references-${params.topic}-${params.goal}-${params.level}`);
                              
                              navigate(`/quiz?topic=${params.topic}&goal=${params.goal}&level=${params.level}`);
                            }}
                            className="px-4 py-1 border border-black bg-black text-white font-medium rounded text-base hover:bg-gray-800 transition-colors"
                            style={{minWidth: '120px'}}
                            data-tour="quiz-button"
                          >
                            Take Quiz
                          </button>
                        </div>
                      </div>
                    );
                  } else {
                    // Initial start reading screen
                    return (
                      <div className="flex flex-col items-center justify-center h-full text-center p-4">
                        <img src="/Group 27.png" alt="ReadSmart" className="h-16 mb-4" />
                        <h3 className="text-lg font-bold text-gray-800 mb-2">{instructionData.title}</h3>
                        <p className="text-sm text-gray-600 mb-6">
                          This reading exercise will guide you through a research paper with structured instructions.
                        </p>
                        <button 
                          onClick={startReading}
                          className="px-6 py-3 bg-black text-white font-medium rounded hover:bg-gray-800 transition-colors"
                        >
                          Start Reading
                        </button>
                      </div>
                    );
                  }
                })()
              )}
            </>
          ) : (
            <div className="p-4 bg-gray-100 rounded-lg">
              <p className="text-sm text-gray-600">Loading instructions...</p>
              <p className="text-xs text-gray-500 mt-2">
                Topic: {params.topic} | Goal: {params.goal} | Level: {params.level}
              </p>
            </div>
          )}

          {/* Section progress - Show completed sections */}
          {instructionData && Object.keys(instructionData.sections).map((sectionKey) => {
            const completed = completedSections[sectionKey];
            if (!completed) return null;
            
            return (
              <div key={sectionKey} className="flex items-center justify-between p-3 bg-white rounded-lg shadow-sm">
                <span className="text-sm font-medium text-black">
                  {sectionKey.charAt(0).toUpperCase() + sectionKey.slice(1)}: Completed
                </span>
                <div className="w-6 h-6 rounded-full bg-red-600 flex items-center justify-center">
                  <span className="text-white text-sm">✓</span>
                </div>
              </div>
            );
          })}
        </div>
        
        {/* Bottom controls - only show Take Quiz button when in reading mode */}
        {showInstructions && (
          <div 
            className="p-4 bg-gray-100 border-t w-full flex-shrink-0" 
            style={{ 
              minWidth: "384px !important", 
              width: "384px !important",
              maxWidth: "384px !important",
              boxSizing: "border-box"
            }}
          >
            <div className="flex justify-center">
              <button 
                className={`px-6 py-3 text-base font-medium rounded-md shadow-md transition-colors ${
                  instructionData && Object.values(completedSections).every(Boolean)
                    ? 'bg-[#a51515] hover:bg-[#8b1010] text-white cursor-pointer'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
                disabled={!instructionData || !Object.values(completedSections).every(Boolean)}
                onClick={() => {
                  if (instructionData && Object.values(completedSections).every(Boolean)) {
                    // Stop the reading timer
                    setIsTimerActive(false);
                    
                    // Clear notes when navigating to quiz
                    setNotes([]);
                    localStorage.removeItem(`reading-notes-${params.topic}-${params.goal}-${params.level}`);
                    
                    // Clear references when navigating to quiz
                    setReferences([]);
                    localStorage.removeItem(`reading-references-${params.topic}-${params.goal}-${params.level}`);
                    
                    navigate(`/quiz?topic=${params.topic}&goal=${params.goal}&level=${params.level}`);
                  }
                }}
              >
                Take Quiz
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Note Modal - Improved visibility and positioning */}
      {showNoteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-[200] modal-overlay">
          <div className="bg-white rounded-lg p-6 w-96 max-w-full shadow-xl">
            <h3 className="text-lg font-bold mb-4 text-black">Add a Note</h3>
            <form onSubmit={handleNoteSubmit}>
              <textarea
                className="w-full border border-gray-300 rounded p-2 h-32 mb-4 text-black"
                placeholder="Enter your notes here..."
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                autoFocus
              ></textarea>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  className="px-4 py-2 bg-[#a51515] text-white rounded hover:bg-[#8b1010] transition"
                  onClick={() => setShowNoteModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#a51515] text-white rounded hover:bg-[#8b1010] transition"
                  disabled={!noteText.trim()}
                >
                  Save Note
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* References Modal - Improved visibility and positioning */}
      {showReferencesModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-[200] modal-overlay">
          <div className="bg-white rounded-lg p-6 w-96 max-w-full shadow-xl">
            <h3 className="text-lg font-bold mb-4 text-black">Track References</h3>
            
            {/* Reference form - improved layout and styling */}
            <div className="mb-4">
              <input
                type="text"
                className="w-full border border-gray-300 rounded p-2 mb-2 text-black"
                placeholder="Paper Title"
                value={newReference.paper}
                onChange={(e) => setNewReference({ ...newReference, paper: e.target.value })}
              />
              <input
                type="text"
                className="w-full border border-gray-300 rounded p-2 mb-2 text-black"
                placeholder="Author(s)"
                value={newReference.author}
                onChange={(e) => setNewReference({ ...newReference, author: e.target.value })}
              />
              <input
                type="text"
                className="w-full border border-gray-300 rounded p-2 mb-4 text-black"
                placeholder="Year"
                value={newReference.year}
                onChange={(e) => setNewReference({ ...newReference, year: e.target.value })}
              />
              <button
                onClick={addReference}
                className="w-full py-2 bg-[#a51515] text-white font-medium rounded hover:bg-[#8b1010] transition-colors"
              >
                Add Reference
              </button>
            </div>
            
            {/* References list - improved styling */}
            <div className="max-h-60 overflow-y-auto">
              {references.length === 0 ? (
                <p className="text-sm text-gray-500 text-center py-4">No references added yet.</p>
              ) : (
                references.map((ref, index) => (
                  <div key={index} className="flex flex-col bg-gray-50 rounded-lg p-3 mb-3 shadow-sm">
                    <span className="text-black font-medium">{ref.paper}</span>
                    <span className="text-sm text-gray-700">{ref.author} ({ref.year})</span>
                  </div>
                ))
              )}
            </div>
            
            <div className="flex justify-end gap-2 mt-4">
              <button
                type="button"
                className="px-4 py-2 bg-[#a51515] text-white rounded hover:bg-[#8b1010] transition"
                onClick={() => setShowReferencesModal(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Guided Tour Component */}
      <GuidedTour 
        isVisible={showGuidedTour}
        onComplete={handleTourComplete}
        onSkip={handleTourSkip}
      />
    </div>
  );
}
