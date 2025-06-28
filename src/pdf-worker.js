import { pdfjs } from 'react-pdf';

// Initialize the PDF.js worker
pdfjs.GlobalWorkerOptions.workerSrc = 
  `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;

console.log('PDF.js worker initialized with version:', pdfjs.version);
