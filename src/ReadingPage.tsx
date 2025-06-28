import React, { useState, useEffect, useMemo, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { FaPlay, FaFileAlt, FaUndo, FaFont, FaSearch, FaPrint, FaSyncAlt } from "react-icons/fa";
import { Document, Page } from 'react-pdf';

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

// Set up PDF.js worker
// import { pdfjs } from 'react-pdf';
// console.log('pdfjs version:', pdfjs.version);
// pdfjs.GlobalWorkerOptions.workerSrc =
//   `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;

// Define TypeScript interface for PDFViewer props
interface PDFViewerProps {
  file: string;
  pageNumber: number;
  numPages: number;
  onLoadSuccess: ({ numPages }: { numPages: number }) => void;
  scale: number;
  options: {
    cMapUrl: string;
    cMapPacked: boolean;
  };
}

// Main PDF viewing component with proper TypeScript typing
const PDFViewer: React.FC<PDFViewerProps> = ({ file, pageNumber, numPages, onLoadSuccess, scale, options }) => {
  return (
    <div className="w-full h-full flex items-center justify-center overflow-auto bg-gray-200">
      <Document
        file={file}
        onLoadSuccess={onLoadSuccess}
        loading={<div className="text-gray-500 p-8">Loading PDF...</div>}
        error={<div className="text-red-500 p-8">Failed to load PDF. Please check if the file exists.</div>}
        options={options}
      >
        <Page 
          pageNumber={pageNumber}
          scale={scale} 
          className="shadow-lg"
          renderTextLayer={false}
          renderAnnotationLayer={false}
        />
      </Document>
    </div>
  );
};

export default function ReadingPage() {
  const navigate = useNavigate();
  const location = useLocation();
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
  
  const [numPages, setNumPages] = useState<number>(0);
  const [pageNumber, setPageNumber] = useState<number>(1);
  const [scale, setScale] = useState<number>(0.75);
  
  // Add container ref and width state
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState<number | null>(null);
  
  // Improved resize handler with debounce for better performance
  useEffect(() => {
    function handleResize() {
      if (containerRef.current) {
        setContainerWidth(containerRef.current.clientWidth);
      }
    }
    
    // Initial measurement
    handleResize();
    
    // Handle window resizing
    window.addEventListener("resize", handleResize);
    
    return () => window.removeEventListener("resize", handleResize);
  }, []);
  
  // Load instruction data based on parameters
  const loadInstructionData = async (topic: string, goal: string, level: string) => {
    try {
      // Map parameter values to file naming convention
      const topicMap: {[key: string]: string} = {
        'ai': '1',
        '1': '1'
      };
      
      const goalMap: {[key: string]: string} = {
        'understand': '1',
        'analyze': '2',
        '1': '1',
        '2': '2'
      };
      
      const levelMap: {[key: string]: string} = {
        'beginner': '1',
        'intermediate': '2',
        'advanced': '3',
        '1': '1',
        '2': '2',
        '3': '3'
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

  const moveToNextSection = () => {
    if (!instructionData) return;
    
    const sectionKeys = Object.keys(instructionData.sections);
    const currentIndex = sectionKeys.indexOf(currentSectionKey);
    
    if (currentIndex < sectionKeys.length - 1) {
      // Mark current section as completed
      setCompletedSections(prev => ({
        ...prev,
        [currentSectionKey]: true
      }));
      
      // Move to next section
      setCurrentSectionKey(sectionKeys[currentIndex + 1]);
      setCurrentSectionPartIndex(0);
    }
  };

  const allCompleted = Object.values(completedSections).every(Boolean);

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
  
  // Memoize the options object to prevent unnecessary re-renders
  const pdfOptions = useMemo(() => ({
    cMapUrl: 'https://unpkg.com/pdfjs-dist@3.11.174/cmaps/',
    cMapPacked: true,
  }), []);

  return (
    <div className="fixed inset-0 flex bg-white">
      {/* Left Sidebar - Fixed width that won't shrink */}
      <div 
        className="w-56 flex flex-col h-full bg-[#a51515] text-white font-sans" 
        style={{ minWidth: "224px", maxWidth: "224px" }}
      >
        {/* Logo - slightly smaller */}
        <div className="flex items-center px-3 pt-4 pb-2">
          <img src="/logo.png" alt="" className="w-6 h-6 mr-2" />
          <span className="text-xl font-bold">ReadSmart</span>
        </div>
        
        {/* Topic and Goal info */}
        {params.topic && params.goal && (
          <div className="px-4 py-2 border-t border-white/30">
            <div className="text-sm opacity-80">
              <span className="font-bold">Topic:</span> {params.topic.charAt(0).toUpperCase() + params.topic.slice(1)}
            </div>
            <div className="text-sm opacity-80 mt-1">
              <span className="font-bold">Goal:</span> {params.goal.charAt(0).toUpperCase() + params.goal.slice(1)}
            </div>
            <div className="text-sm opacity-80 mt-1">
              <span className="font-bold">Level:</span> {params.level.charAt(0).toUpperCase() + params.level.slice(1)}
            </div>
          </div>
        )}
        
        {/* Tools */}
        <div className="border-t border-white border-opacity-30 mt-2 pt-2 px-4">
          <span className="uppercase text-xs font-bold opacity-80">Tools</span>
          <div className="grid grid-cols-4 gap-3 mt-3 mb-2">
            <FaPlay className="w-6 h-6 mx-auto cursor-pointer hover:text-yellow-300" />
            <FaSyncAlt className="w-6 h-6 mx-auto cursor-pointer hover:text-yellow-300" />
            <FaFileAlt className="w-6 h-6 mx-auto cursor-pointer hover:text-yellow-300" />
            <FaUndo className="w-6 h-6 mx-auto cursor-pointer hover:text-yellow-300" />
            <FaFont className="w-6 h-6 mx-auto cursor-pointer hover:text-yellow-300" />
            <FaPrint className="w-6 h-6 mx-auto cursor-pointer hover:text-yellow-300" />
            <FaSearch className="w-6 h-6 mx-auto cursor-pointer hover:text-yellow-300" />
            {/* If you have more, add here */}
          </div>
        </div>
        
        {/* Progress - Updated with smaller text */}
        <div className="border-t border-white border-opacity-30 pt-2 pb-1 px-4 flex-1">
          <span className="uppercase text-xs font-bold opacity-80">Progress</span>
          <div className="relative mt-3 ml-4">
            {/* Vertical line */}
            <div className="absolute left-[-16px] top-2 w-1 h-[calc(100%-18px)] bg-white bg-opacity-30 z-0 rounded"></div>
            {/* Steps - Smaller text and reduced spacing */}
            <ul className="relative z-10 flex flex-col gap-y-2 text-xs">
              {instructionData && Object.keys(instructionData.sections).map((sectionKey) => {
                const completed = completedSections[sectionKey];
                const isCurrent = sectionKey === currentSectionKey;
                return (
                  <li key={sectionKey} className="flex items-center relative">
                    {/* Dot - slightly smaller */}
                    <div
                      className={`w-3 h-3 rounded-full border-2 flex-shrink-0
                      ${completed ? 'bg-white border-white' : 
                        isCurrent ? 'bg-yellow-400 border-yellow-400' : 'bg-[#a51515] border-white'}
                      absolute -left-4 top-1/2 -translate-y-1/2`}
                    ></div>
                    {/* Label - smaller text */}
                    <button
                      onClick={() => toggleSection(sectionKey)}
                      className={`
                        text-left pl-2 text-xs transition
                        ${completed ? "font-bold text-white" : 
                          isCurrent ? "font-semibold text-yellow-200" : "italic text-white/70"}
                        hover:text-yellow-200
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
        
        {/* Bottom Buttons */}
        <div className="px-4 pb-8 mt-auto space-y-4">
          <button className="flex items-center gap-2 text-white text-sm opacity-90 hover:opacity-100">
            <span role="img" aria-label="author">📝</span>
            Track Authors
          </button>
          <button className="flex items-center gap-2 text-white text-sm opacity-90 hover:opacity-100">
            <span role="img" aria-label="note">📋</span>
            Note Gaps
          </button>
          <button className="flex items-center gap-2 text-white text-sm opacity-90 hover:opacity-100">
            <span role="img" aria-label="help">❓</span>
            Help
          </button>
        </div>
      </div>


      {/* Main PDF Area - Will expand/contract as needed */}
      <div className="flex-1 flex flex-col h-full relative group bg-gray-200">
        {/* Floating Top Toolbar */}
        <div className="absolute top-0 left-0 w-full z-10 flex items-center justify-between bg-white/90 border-b p-1
                        opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-opacity duration-200">
          <div className="flex items-center space-x-2">
            <button 
              onClick={previousPage} 
              disabled={pageNumber <= 1}
              className="px-3 py-1 bg-white border rounded disabled:opacity-50"
            >
              Previous
            </button>
            <span className="text-sm">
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
              onClick={() => setScale(Math.max(0.5, scale - 0.1))} 
              className="px-2 py-1 bg-white border rounded"
            >
              -
            </button>
            <span className="text-sm">{Math.round(scale * 100)}%</span>
            <button 
              onClick={() => setScale(Math.min(2.0, scale + 0.1))} 
              className="px-2 py-1 bg-white border rounded"
            >
              +
            </button>
          </div>
        </div>

        {/* PDF Scroll Area - Fixed to enable proper scrolling when zoomed */}
        <div 
          className="flex-1 min-h-0 overflow-auto h-full w-full"
          ref={containerRef}
        >
          <div className="flex justify-center">
            <PDFViewer
              file={pdfPath}
              pageNumber={pageNumber}
              numPages={numPages}
              onLoadSuccess={onDocumentLoadSuccess}
              scale={scale}
              options={pdfOptions}
            />
          </div>
        </div>

        {/* Floating Bottom Toolbar */}
        <div className="absolute bottom-0 left-0 w-full z-10 flex items-center justify-between bg-white/90 p-3
                      opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-opacity duration-200">
          <div className="flex items-center space-x-4">
            <span className="text-sm text-black font-medium">01:15:00 Reading Time</span>
          </div>
          <span className="text-sm text-black font-medium">6/10</span>
        </div>
      </div>

      {/* Right Sidebar - Also fixed width that won't shrink */}
      <div 
        className="w-80 flex flex-col h-full bg-gray-100 border-l flex-shrink-0"
        style={{ minWidth: "320px", maxWidth: "320px" }}
      >
        {/* Instructions header - ensure it doesn't shrink */}
        <div className="bg-[#a51515] text-white p-4 w-full" style={{ minWidth: "320px" }}>
          <h3 className="font-bold text-lg">Instructions</h3>
        </div>
        
        {/* Instructions content - ensure it doesn't shrink */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-3 w-full" style={{ minWidth: "320px" }}>
          
          {instructionData ? (
            <>
              {/* Current Section Display */}
              <div className="p-4 bg-white rounded-lg shadow-sm">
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
                      <span>{instruction}</span>
                    </li>
                  ))}
                </ul>
              </div>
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
          
          {/* Annotations section header */}
          <div className="pt-2 border-t border-gray-200 mt-4">
            <h4 className="font-medium text-black mb-2">Your Annotations</h4>
          </div>
          
          {/* Annotations */}
          <div className="bg-yellow-50 p-3 rounded border border-yellow-200">
            <div className="flex justify-between items-start mb-2">
              <span className="text-xs font-medium text-black">Highlight</span>
              <span className="text-xs text-black">p.1</span>
            </div>
            <p className="text-sm text-black">The focus of these tools has tended to be on formative feedback...</p>
          </div>
          
          <div className="bg-blue-50 p-3 rounded border border-blue-200">
            <div className="flex justify-between items-start mb-2">
              <span className="text-xs font-medium text-black">Definition</span>
              <span className="text-xs text-black">p.2</span>
            </div>
            <p className="text-sm text-black">Various computational analysis techniques focusing on present learning...</p>
          </div>
          
          <div className="bg-green-50 p-3 rounded border border-green-200">
            <div className="flex justify-between items-start mb-2">
              <span className="text-xs font-medium text-black">Method</span>
              <span className="text-xs text-black">p.3</span>
            </div>
            <p className="text-sm text-black">This section describes the methodology used in the research...</p>
          </div>
          
          <button className="w-full bg-gray-200 hover:bg-gray-300 text-black py-2 rounded text-sm mt-2">
            Add Annotation
          </button>
        </div>
        
        {/* Bottom controls - ensure they don't shrink */}
        <div className="p-4 bg-gray-100 border-t w-full" style={{ minWidth: "320px" }}>
          {instructionData && currentSectionKey ? (
            <button 
              onClick={handleNext}
              className="w-full py-2 bg-[#a51515] text-white font-medium rounded mb-4 hover:bg-[#8b1010] transition-colors"
            >
              {(() => {
                const section = getCurrentSection();
                const sectionKeys = Object.keys(instructionData.sections);
                const currentIndex = sectionKeys.indexOf(currentSectionKey);
                const isLastSection = currentIndex === sectionKeys.length - 1;
                
                if (section && Array.isArray(section.read_instructions_bullets[0])) {
                  const totalParts = (section.read_instructions_bullets as string[][]).length;
                  const isLastPart = currentSectionPartIndex === totalParts - 1;
                  
                  if (isLastPart && isLastSection) {
                    return "Complete Reading";
                  } else if (isLastPart) {
                    return "Next Section";
                  } else {
                    return "Next";
                  }
                } else {
                  return isLastSection ? "Complete Reading" : "Next Section";
                }
              })()}
            </button>
          ) : (
            <button className="w-full py-2 bg-gray-400 text-white font-medium rounded mb-4" disabled>
              Loading...
            </button>
          )}
          
          <div className="flex justify-center">
            <button 
              className={`px-6 py-2 text-sm rounded transition-colors ${
                instructionData && Object.values(completedSections).every(Boolean)
                  ? 'bg-green-600 hover:bg-green-700 text-white cursor-pointer'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
              disabled={!instructionData || !Object.values(completedSections).every(Boolean)}
            >
              Take Quiz
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}


