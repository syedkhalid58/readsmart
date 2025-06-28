import React, { useState, useEffect, useMemo, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { FaPlay, FaFileAlt, FaUndo, FaFont, FaSearch, FaPrint, FaSyncAlt } from "react-icons/fa";
import { Document, Page } from 'react-pdf';

// Set up PDF.js worker


// import { pdfjs } from 'react-pdf';
// console.log('pdfjs version:', pdfjs.version);

// pdfjs.GlobalWorkerOptions.workerSrc =
//   `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;


const progressSteps = [
  { key: "title", label: "Title" },
  { key: "abstract", label: "Abstract" },
  { key: "introduction", label: "Introduction" },
  { key: "relatedWork", label: "Related Work" },
  { key: "methods", label: "Methods" },
  { key: "results", label: "Results" },
  { key: "discussion", label: "Discussion" },
  { key: "conclusion", label: "Conclusion" },
];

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
  const [completedSections, setCompletedSections] = useState({
    title: false,
    abstract: false,
    introduction: false,
    relatedWork: false,
    methods: false,
    results: false,
    discussion: false,
    conclusion: false
  });
  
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
  
  const toggleSection = (section: keyof typeof completedSections) => {
    setCompletedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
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

  // Parse URL parameters
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const topic = searchParams.get('topic') || "";
    const goal = searchParams.get('goal') || "";
    const level = searchParams.get('level') || "";
    
    console.log("URL params received:", { topic, goal, level });
    setParams({ topic, goal, level });
    
    // You could use this information to load the appropriate PDF
    console.log(`Loading content for: Topic=${topic}, Goal=${goal}, Level=${level}`);
    
    // Here you could dynamically set the PDF file based on these parameters
    // For example: setPdfFile(`/pdfs/${topic}/${goal}/${level}.pdf`);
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
              {progressSteps.map((step, idx) => {
                const completed = completedSections[step.key as keyof typeof completedSections];
                return (
                  <li key={step.key} className="flex items-center relative">
                    {/* Dot - slightly smaller */}
                    <div
                      className={`w-3 h-3 rounded-full border-2 flex-shrink-0
                      ${completed ? 'bg-white border-white' : 'bg-[#a51515] border-white'}
                      absolute -left-4 top-1/2 -translate-y-1/2`}
                    ></div>
                    {/* Label - smaller text */}
                    <button
                      onClick={() => toggleSection(step.key as keyof typeof completedSections)}
                      className={`
                        text-left pl-2 text-xs transition
                        ${completed ? "font-bold text-white" : "italic text-white/70"}
                        ${["methods", "results", "discussion", "conclusion"].includes(step.key) && completed ? "underline" : ""}
                        hover:text-yellow-200
                      `}
                      style={{ minWidth: "100px" }}
                    >
                      {step.label}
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
              file="/sample-research-paper.pdf"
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
          {/* Section progress */}
          <div className="flex items-center justify-between p-3 bg-white rounded-lg shadow-sm">
            <span className="text-sm font-medium text-black">Title: Completed (1/1)</span>
            <div className="w-6 h-6 rounded-full bg-red-600 flex items-center justify-center">
              <span className="text-white text-sm">✓</span>
            </div>
          </div>
          
          <div className="flex items-center justify-between p-3 bg-white rounded-lg shadow-sm">
            <span className="text-sm font-medium text-black">Abstract: Completed (2/2)</span>
            <div className="w-6 h-6 rounded-full bg-red-600 flex items-center justify-center">
              <span className="text-white text-sm">✓</span>
            </div>
          </div>
          
          <div className="flex items-center justify-between p-3 bg-white rounded-lg shadow-sm">
            <span className="text-sm font-medium text-black">Introduction: Completed (1/1)</span>
            <div className="w-6 h-6 rounded-full bg-red-600 flex items-center justify-center">
              <span className="text-white text-sm">✓</span>
            </div>
          </div>
          
          <div className="flex items-center justify-between p-3 bg-white rounded-lg shadow-sm">
            <span className="text-sm font-medium text-black">Related Work: Completed (3/3)</span>
            <div className="w-6 h-6 rounded-full bg-red-600 flex items-center justify-center">
              <span className="text-white text-sm">✓</span>
            </div>
          </div>

          {/* Methods section */}
          <div className="p-4 bg-white rounded-lg shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-medium text-black">Methods (1/3)</h4>
              <div className="flex">
                <div className="w-2 h-2 bg-red-600 rounded-full mx-0.5"></div>
                <div className="w-2 h-2 bg-gray-300 rounded-full mx-0.5"></div>
                <div className="w-2 h-2 bg-gray-300 rounded-full mx-0.5"></div>
              </div>
            </div>
            <ul className="text-sm space-y-3 text-black">
              <li className="flex">
                <span className="mr-2">•</span>
                <span>The Methods section (Section 4). That's where the key steps are.</span>
              </li>
              <li className="flex">
                <span className="mr-2">•</span>
                <span>Look for headings like "4.3 Writer Analytics" and "4.4 Tool Design" they outline how the system works.</span>
              </li>
              <li className="flex">
                <span className="mr-2">•</span>
                <span>Highlight the sentences that describe how the feedback is given especially at the sentence level.</span>
              </li>
              <li className="flex">
                <span className="mr-2">•</span>
                <span>Pay attention to any numbered lists they break down steps clearly. Tag them as "Process".</span>
              </li>
              <li className="flex">
                <span className="mr-2">•</span>
                <span>Match the diagram (Figure 1.2) with what's described in 4.4 this helps you link visuals to text.</span>
              </li>
            </ul>
          </div>
          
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
          <button className="w-full py-2 bg-[#a51515] text-white font-medium rounded mb-4">
            Next
          </button>
          <div className="flex justify-between">
            <button className="px-4 py-2 bg-gray-800 text-white text-sm rounded">
              Finish Reading
            </button>
            <button className="px-4 py-2 bg-gray-500 text-white text-sm rounded">
              Take Quiz
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}


