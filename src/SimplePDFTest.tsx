import React, { useState } from 'react';
import { Document, Page } from 'react-pdf';

export default function SimplePDFTest() {
  const [numPages, setNumPages] = useState<number>(0);
  const [pageNumber, setPageNumber] = useState<number>(1);

  function onDocumentLoadSuccess({ numPages }: { numPages: number }): void {
    setNumPages(numPages);
    console.log('PDF loaded with', numPages, 'pages');
  }

  return (
    <div style={{ padding: '20px' }}>
      <h1>Simple PDF Test</h1>
      <p>Try to select text in the PDF below:</p>
      
      <div style={{ border: '1px solid #ccc', padding: '10px' }}>
        <Document
          file="/A General Multi-method Approach to Data-Driven Redesign of Tutoring System.pdf"
          onLoadSuccess={onDocumentLoadSuccess}
          onLoadError={(error) => {
            console.error('PDF load error:', error);
          }}
        >
          <Page 
            pageNumber={pageNumber}
            renderTextLayer={true}
            renderAnnotationLayer={true}
            onLoadSuccess={() => {
              console.log('Page rendered successfully');
            }}
          />
        </Document>
      </div>
      
      <p>Page {pageNumber} of {numPages}</p>
      
      <div>
        <button 
          onClick={() => setPageNumber(prev => Math.max(1, prev - 1))}
          disabled={pageNumber <= 1}
        >
          Previous
        </button>
        <button 
          onClick={() => setPageNumber(prev => Math.min(numPages, prev + 1))}
          disabled={pageNumber >= numPages}
        >
          Next
        </button>
      </div>
    </div>
  );
}
