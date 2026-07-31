// Manual test for PDF export. Run with: npm run test:pdf
// Generates a sample document and writes a real PDF to disk so you can
// eyeball it - not just check that bytes came out.

import fs from 'node:fs'
import { streamDocumentPdf } from '../src/services/pdfService.js'

const sampleDoc = {
  title: 'Test Export Document',
  type: 'Project Report',
  wordCount: 120,
  pages: 1,
  sections: [
    { heading: 'Executive Summary', list: false, content: 'This is a paragraph section to confirm text wrapping works correctly.' },
    { heading: 'Next Steps', list: true, content: ['First action item', 'Second action item', 'Third action item'] },
  ],
}

const outPath = new URL('./sample_output.pdf', import.meta.url)
const writeStream = fs.createWriteStream(outPath)

streamDocumentPdf(sampleDoc, writeStream)

writeStream.on('finish', () => {
  const stats = fs.statSync(outPath)
  if (stats.size > 0) {
    console.log(`ok   - PDF written successfully (${stats.size} bytes) -> ${outPath.pathname}`)
  } else {
    console.log('FAIL - PDF file is empty')
    process.exit(1)
  }
})
