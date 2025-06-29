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
  if (!text.includes('**')) return text;
  
  const parts = text.split(/(\*\*.*?\*\*)/g);
  return parts.map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      // Remove the ** markers and wrap the text in a strong tag
      const boldText = part.substring(2, part.length - 2);
      return <strong key={index}>{boldText}</strong>;
    }
    return part;
  });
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
          setCurrentSectionPartIndex(0);
          
          // Initialize completion status
          const initialCompletion: {[key: string]: boolean} = {};
          sectionKeys.forEach(key => {
            initialCompletion[key] = false;
          });
          setCompletedSections(initialCompletion);
        }
      } else {
        console.error('Failed to load instruction data:', response.status, response.statusText);
        console.error('Attempted URL:', `/data/reading_information_instruction/${fileName}`);
      }
    } catch (error) {
      console.error('Error loading instruction data:', error);
    }
  };

  // Dragging event handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    // Prevent dragging if clicking on buttons or interactive elements
    const target = e.target as HTMLElement;
    if (target.tagName === 'BUTTON' || target.closest('button') || target.classList.contains('copy-text-button')) {
      return;
    }
    
    setIsDragging(true);
    setDragStartX(e.clientX);
    setDragStartY(e.clientY);
    setDragStartOffset(dragOffset);
    e.preventDefault();
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    
    const deltaX = e.clientX - dragStartX;
    const deltaY = e.clientY - dragStartY;
    const newOffset = {
      x: Math.max(-600, Math.min(600, dragStartOffset.x + deltaX)), // Limit drag range
      y: Math.max(-400, Math.min(400, dragStartOffset.y + deltaY))  // Limit vertical drag range
    };
    setDragOffset(newOffset);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Add global mouse event listeners for dragging
  useEffect(() => {
    const handleGlobalMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      
      const deltaX = e.clientX - dragStartX;
      const deltaY = e.clientY - dragStartY;
      const newOffset = {
        x: Math.max(-600, Math.min(600, dragStartOffset.x + deltaX)),
        y: Math.max(-400, Math.min(400, dragStartOffset.y + deltaY))
      };
      setDragOffset(newOffset);
    };

    const handleGlobalMouseUp = () => {
      // Stop dragging on any global mouse up
      setIsDragging(false);
    };

    if (isDragging) {
      document.addEventListener('mousemove', handleGlobalMouseMove);
      document.addEventListener('mouseup', handleGlobalMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleGlobalMouseMove);
      document.removeEventListener('mouseup', handleGlobalMouseUp);
    };
  }, [isDragging, dragStartX, dragStartY, dragStartOffset]);

  const toggleSection = (section: keyof typeof completedSections) => {
    setCompletedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  // Get current section data
  const getCurrentSection = () => {
    if (!instructionData || !currentSectionKey) return null;
    return instructionData.sections[currentSectionKey];
  };

  // Get current instructions
  const getCurrentInstructions = () => {
    const section = getCurrentSection();
    if (!section) return [];
    
    const bullets = section.read_instructions_bullets;
    if (Array.isArray(bullets[0])) {
      // It's a list of lists, return the current part
      return (bullets as string[][])[currentSectionPartIndex] || [];
    } else {
      // It's a simple list
      return bullets as string[];
    }
  };

  // Navigation functions
  const handleNext = () => {
    const section = getCurrentSection();
    if (!section || !instructionData) return;
    
    const bullets = section.read_instructions_bullets;
    if (Array.isArray(bullets[0])) {
      // Multi-part section
      const totalParts = (bullets as string[][]).length;
      if (currentSectionPartIndex < totalParts - 1) {
        // Move to next part of current section
        setCurrentSectionPartIndex(prev => prev + 1);
      } else {
        // Move to next section
        moveToNextSection();
      }
    } else {
      // Single part section, move to next section
      moveToNextSection();
    }
  };

  // Function to handle going back to previous instruction or section
  const handlePrevious = () => {
    const section = getCurrentSection();
    if (!section || !instructionData) return;
    
    const bullets = section.read_instructions_bullets;
    if (Array.isArray(bullets[0])) {
      // Multi-part section
      if (currentSectionPartIndex > 0) {
        // Move to previous part of current section
        setCurrentSectionPartIndex(prev => prev - 1);
      } else {
        // Move to previous section if not the first section
        moveToPreviousSection();
      }
    } else {
      // Single part section, move to previous section if possible
      moveToPreviousSection();
    }
  };

  // Function to move to previous section
  const moveToPreviousSection = () => {
    if (!instructionData) return;
    
    const sectionKeys = Object.keys(instructionData.sections);
    const currentIndex = sectionKeys.indexOf(currentSectionKey);
    
    if (currentIndex > 0) {
      // Move to previous section
      const previousSectionKey = sectionKeys[currentIndex - 1];
      setCurrentSectionKey(previousSectionKey);
      
      // Set to last part of previous section
      const previousSection = instructionData.sections[previousSectionKey];
      const bullets = previousSection.read_instructions_bullets;
      if (Array.isArray(bullets[0])) {
        const totalParts = (bullets as string[][]).length;
        setCurrentSectionPartIndex(totalParts - 1);
      } else {
        setCurrentSectionPartIndex(0);
      }
    }
    // If it's the first section, do nothing
  };

  const moveToNextSection = () => {
    if (!instructionData) return;
    
    const sectionKeys = Object.keys(instructionData.sections);
    const currentIndex = sectionKeys.indexOf(currentSectionKey);
    
    // Mark current section as completed
    setCompletedSections(prev => ({
      ...prev,
      [currentSectionKey]: true
    }));
    
    if (currentIndex < sectionKeys.length - 1) {
      // Move to next section
      setCurrentSectionKey(sectionKeys[currentIndex + 1]);
      setCurrentSectionPartIndex(0);
    } else {
      // This was the last section, show congratulations and prompt to take quiz
      setShowInstructions(false); // Hide instructions to show congratulations message
      setIsTimerActive(false); // Stop the reading timer
    }
  };

  const copySelectedText = async () => {
    if (selectedText) {
      try {
        await navigator.clipboard.writeText(selectedText);
        // Show success feedback
        setShowCopyButton(false);
        
        // Clear selection
        const selection = window.getSelection();
        if (selection) {
          selection.removeAllRanges();
        }
        
        // Show temporary success message
        const successDiv = document.createElement('div');
        successDiv.innerHTML = '✓ Text copied!';
        successDiv.style.position = 'fixed';
        successDiv.style.top = '20px';
        successDiv.style.right = '20px';
        successDiv.style.backgroundColor = '#10b981';
        successDiv.style.color = 'white';
        successDiv.style.padding = '8px 16px';
        successDiv.style.borderRadius = '6px';
        successDiv.style.zIndex = '9999';
        successDiv.style.fontSize = '14px';
        successDiv.style.fontWeight = '500';
        document.body.appendChild(successDiv);
        
        setTimeout(() => {
          document.body.removeChild(successDiv);
        }, 2000);
        
      } catch (err) {
        console.error('Failed to copy text: ', err);
        // Fallback for older browsers
        const textArea = document.createElement('textarea');
        textArea.value = selectedText;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        setShowCopyButton(false);
      }
    }
  };

  // Handle text selection globally instead of on the PDF container
  useEffect(() => {
    const handleSelectionChange = () => {
      const selection = window.getSelection();
      console.log('Selection change detected:', selection?.toString());
      
      if (selection && selection.toString().trim()) {
        const selectedText = selection.toString().trim();
        console.log('Selected text:', selectedText);
        
        // Only show copy button if the selection is within the PDF text layer
        try {
          const range = selection.getRangeAt(0);
          const container = range.commonAncestorContainer;
          console.log('Selection container:', container);
          
          const pdfTextLayer = container.nodeType === Node.TEXT_NODE 
            ? container.parentElement?.closest('.react-pdf__Page__textContent')
            : (container as Element)?.closest('.react-pdf__Page__textContent');
          
          console.log('PDF text layer found:', pdfTextLayer);
          
          if (pdfTextLayer) {
            const rect = range.getBoundingClientRect();
            console.log('Selection rect:', rect);
            setSelectedText(selectedText);
            setShowCopyButton(true);
            setCopyButtonPosition({
              x: rect.right + 10,
              y: rect.top - 5
            });
          } else {
            console.log('Selection not in PDF text layer');
            setShowCopyButton(false);
            setSelectedText("");
          }
        } catch (e) {
          console.error('Error handling selection:', e);
          // Handle any errors with range access
          setShowCopyButton(false);
          setSelectedText("");
        }
      } else {
        setShowCopyButton(false);
        setSelectedText("");
      }
    };

    document.addEventListener('selectionchange', handleSelectionChange);
    return () => document.removeEventListener('selectionchange', handleSelectionChange);
  }, []);

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Ctrl+C or Cmd+C to copy selected text
      if ((event.ctrlKey || event.metaKey) && event.key === 'c' && selectedText) {
        event.preventDefault();
        copySelectedText();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [selectedText]);

  function onDocumentLoadSuccess({ numPages }: { numPages: number }): void {
    setNumPages(numPages);
  }

  function changePage(offset: number): void {
    setPageNumber(prevPageNumber => prevPageNumber + offset);
  }

  function previousPage(): void {
    changePage(-1);
  }

  function nextPage(): void {
    changePage(1);
  }

  // Parse URL parameters and load instruction data
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const topic = searchParams.get('topic') || "";
    const goal = searchParams.get('goal') || "";
    const level = searchParams.get('level') || "";
    
    console.log("URL params received:", { topic, goal, level });
    setParams({ topic, goal, level });
    
    // Load instruction data if all parameters are present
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
      } catch (e) {
        console.error("Error parsing saved notes:", e);
      }
    }
    
    // Load references from localStorage
    const savedReferences = localStorage.getItem(`reading-references-${params.topic}-${params.goal}-${params.level}`);
    if (savedReferences) {
      try {
        const parsedReferences = JSON.parse(savedReferences);
        if (Array.isArray(parsedReferences)) {
          setReferences(parsedReferences);
        }
      } catch (e) {
        console.error("Error parsing saved references:", e);
      }
    }
  }, [params.topic, params.goal, params.level]);
  
  // Reading timer effect
  useEffect(() => {
    let timerId: number | undefined;
    
    if (isTimerActive) {
      timerId = window.setInterval(() => {
        setReadingTime(prevTime => prevTime + 1);
      }, 1000);
    }
    
    return () => {
      if (timerId) {
        clearInterval(timerId);
      }
    };
  }, [isTimerActive]);
  
  // Start the timer when "Start Reading" is clicked
  const startReading = () => {
    setShowInstructions(true);
    setIsTimerActive(true);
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
              />
              <span className="text-[10px] mt-1">Translate</span>
            </div>
            
            <div className="flex flex-col items-center">
              <FaRobot 
                className="w-6 h-6 mx-auto cursor-pointer hover:text-yellow-300" 
                onClick={() => window.open('https://chat.openai.com/', '_blank')}
                title="Open ChatGPT"
              />
              <span className="text-[10px] mt-1">AI Chat</span>
            </div>
            
            <div className="flex flex-col items-center">
              <FaPrint 
                className="w-6 h-6 mx-auto cursor-pointer hover:text-yellow-300" 
                onClick={() => window.print()}
                title="Print Page"
              />
              <span className="text-[10px] mt-1">Print</span>
            </div>
            
            <div className="flex flex-col items-center">
              <FaSearch 
                className="w-6 h-6 mx-auto cursor-pointer hover:text-yellow-300" 
                onClick={() => window.open('https://scholar.google.com/', '_blank')}
                title="Open Google Scholar"
              />
              <span className="text-[10px] mt-1">Scholar</span>
            </div>
            
            <div className="flex flex-col items-center">
              <FaFileAlt 
                className="w-6 h-6 mx-auto cursor-pointer hover:text-yellow-300" 
                onClick={toggleNoteModal}
                title="Add Notes"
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
              />
              <span className="text-[10px] mt-1">References</span>
            </div>
            
            <div className="flex flex-col items-center">
              <FaInfoCircle 
                className="w-6 h-6 mx-auto cursor-pointer hover:text-yellow-300" 
                onClick={() => alert("ReadSmart v1.0\nHelps you read research papers more effectively.")}
                title="About ReadSmart"
              />
              <span className="text-[10px] mt-1">About</span>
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
        className="flex-1 flex flex-col h-full relative bg-gray-100"
      >
        {/* Simple PDF Embed */}
        <div className="flex-1 h-full w-full p-4">
          <embed
            src={pdfPath}
            type="application/pdf"
            width="100%"
            height="100%"
            className="border rounded shadow-lg"
          />
        </div>

        {/* Reading time display at bottom */}
        <div className="p-3 bg-white border-t text-center">
          <span className="text-sm text-gray-600">Reading Time: {formatTime(readingTime)}</span>
        </div>
      </div>
        {/* Drag Hint - Fixed position */}
        {!isDragging && dragOffset.x === 0 && dragOffset.y === 0 && (
          <div 
            className="absolute top-1/2 transform -translate-y-1/2 z-50 bg-black/70 text-white px-3 py-2 rounded text-sm pointer-events-none"
            style={{
              left: '244px' // 224px (sidebar) + 20px (offset from sidebar)
            }}
          >
            � Drag PDF to reveal content behind sidebars
          </div>
        )}
        
        {/* Drag indicator when dragging - Fixed position */}
        {isDragging && (
          <div 
            className="absolute top-4 transform -translate-x-1/2 z-50 bg-blue-600 text-white px-4 py-2 rounded shadow-lg"
            style={{
              left: 'calc(50% - 80px)' // Approximate center between sidebars
            }}
          >
            Dragging PDF... Release to position
          </div>
        )}

        {/* Floating Top Toolbar - Hidden until hover - FIXED POSITION, between sidebars */}
        <div 
          className="absolute top-0 w-full z-[500] flex items-center justify-between bg-white/90 border-b p-1
                    opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-opacity duration-300"
          style={{
            left: '224px', // Start after left sidebar
            right: '384px', // End before right sidebar  
            width: 'calc(100% - 224px - 384px)' // Width between sidebars
          }}
        >
          <div className="flex items-center space-x-2">
            <button 
              onClick={previousPage} 
              disabled={pageNumber <= 1}
              className="px-3 py-1 bg-white border rounded disabled:opacity-50"
            >
              Previous
            </button>
            <span className="text-sm" style={{ color: '#111', fontWeight: 600 }}>
              Page {pageNumber} of {numPages}
            </span>
            <button 
              onClick={nextPage} 
              disabled={pageNumber >= numPages}
              className="px-3 py-1 bg-white border rounded disabled:opacity-50"
            >
              Next
            </button>
          </div>
          <div className="flex items-center space-x-2">
            <button 
              onClick={() => setScale(prev => Math.min(prev + 0.1, 2))}
              className="p-2 border rounded flex items-center justify-center"
              style={{ color: '#fff', background: '#222', marginLeft: 8, marginRight: 2 }}
              title="Zoom In"
            >
              <FaSearchPlus />
            </button>
            <button 
              onClick={() => setScale(prev => Math.max(prev - 0.1, 0.5))}
              className="p-2 border rounded flex items-center justify-center"
              style={{ color: '#fff', background: '#222', marginLeft: 2 }}
              title="Zoom Out"
            >
              <FaSearchMinus />
            </button>
          </div>
        </div>

        {/* PDF Scroll Area - Only THIS container should scroll, with draggable PDF */}
        <div 
          className="flex-1 h-full w-full relative overflow-auto scroll-container"
          ref={containerRef}
          style={{ 
            userSelect: 'text', 
            pointerEvents: 'auto', 
            background: '#f8f8f8',
            padding: '10px'
          }}
        >
          {/* Draggable PDF Container */}
          <div 
            className="flex justify-center document-container" 
            style={{ 
              paddingTop: "60px", 
              paddingBottom: "60px", 
              minHeight: '100%',
              transform: `translate(${dragOffset.x}px, ${dragOffset.y}px)`,
              transition: isDragging ? 'none' : 'transform 0.2s ease',
              cursor: isDragging ? 'grabbing' : 'grab'
            }}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
          >
            <div 
              style={{ 
                userSelect: isDragging ? 'none' : 'text', 
                pointerEvents: 'auto', 
                position: 'relative',
                width: 'fit-content',
                height: 'fit-content',
                transformOrigin: 'top center',
                paddingTop: '40px',
                margin: '0 auto'
              }} 
              className="pdf-container"
            >
              <PDFViewer
                file={pdfPath}
                pageNumber={pageNumber}
                onLoadSuccess={onDocumentLoadSuccess}
                scale={scale}
                options={pdfOptions}
              />
            </div>
          </div>
          
          {/* Copy Button */}
          {showCopyButton && (
            <button
              className="copy-text-button"
              style={{
                left: copyButtonPosition.x,
                top: copyButtonPosition.y,
              }}
              onClick={copySelectedText}
            >
              Copy Text
            </button>
          )}
        </div>

        {/* Floating Bottom Toolbar - Between sidebars */}
        <div 
          className="absolute bottom-0 z-[500] flex items-center justify-between bg-white/90 p-3
                    opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-opacity duration-300"
          style={{
            left: '224px', // Start after left sidebar
            right: '384px', // End before right sidebar  
            width: 'calc(100% - 224px - 384px)' // Width between sidebars
          }}
        >
          <div className="flex items-center space-x-4">
            <span className="text-sm text-black font-medium">{formatTime(readingTime)} Reading Time</span>
          </div>
          <div className="flex items-center">
            {notes.length > 0 && (
              <div className="relative mr-4">
                <button 
                  onClick={() => setNotesCollapsed(!notesCollapsed)}
                  className="flex items-center text-sm text-white font-medium bg-[#a51515] px-3 py-1.5 rounded hover:bg-[#8b1010] shadow-md"
                >
                  <span>Notes ({notes.length})</span>
                  <span className="ml-1">{notesCollapsed ? '▼' : '▲'}</span>
                </button>
                
                {!notesCollapsed && (
                  <div className="absolute bottom-full right-0 mb-1 bg-white rounded-lg shadow-lg w-64">
                    <div className="p-2 max-h-48 overflow-y-auto">
                      {notes.map((note, index) => (
                        <div key={index} className="p-2 border-b text-sm mb-2 bg-gray-50 rounded shadow-sm text-black">
                          {note}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Right Sidebar - Fixed width that won't shrink */}
      <div 
        className="w-96 flex flex-col h-full bg-gray-100 border-l"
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
        </div>          {/* Instructions content - ensure it doesn't shrink */}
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
                            className="flex-1 px-4 py-1 border border-black bg-gray-900 text-white font-medium rounded text-base hover:bg-gray-800 transition-colors"
                          >
                            Back
                          </button>
                        );
                      }
                    })()}
                    
                    {/* Next/Finish button */}
                    <button 
                      onClick={handleNext}
                      className="flex-1 px-4 py-1 border border-black bg-gray-900 text-white font-medium rounded text-base hover:bg-black transition-colors"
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
                            className="px-4 py-1 border border-black bg-gray-900 text-white font-medium rounded text-base hover:bg-black transition-colors"
                            style={{minWidth: '120px'}}
                          >
                            Review Instructions
                          </button>
                          <button 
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
                            className="px-4 py-1 border border-black bg-gray-900 text-white font-medium rounded text-base hover:bg-[#8b1010] transition-colors"
                            style={{minWidth: '120px'}}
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
                          className="px-6 py-3 bg-[#a51515] text-white font-medium rounded hover:bg-[#8b1010] transition-colors"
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
          
          {/* Section completion indicator if needed */}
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

      {/* Notes list moved to bottom toolbar */}
    </div>
  );
}


