import { pdfjs } from 'react-pdf';

// Initialize the PDF.js worker
pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.js',
  import.meta.url,
).toString();

console.log('PDF.js worker initialized with version:', pdfjs.version);
console.log('PDF.js worker source:', pdfjs.GlobalWorkerOptions.workerSrc);
