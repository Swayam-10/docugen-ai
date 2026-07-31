import pdfParse from 'pdf-parse/lib/pdf-parse.js'
import mammoth from 'mammoth'

// Pulls raw text out of an uploaded file buffer. Multer gives us the file
// in memory (see middleware/upload.js), so everything here works on
// Buffers, no disk access needed.
export async function extractText(buffer, filename) {
  const ext = (filename.split('.').pop() || '').toLowerCase()

  if (ext === 'pdf') {
    const data = await pdfParse(buffer)
    return data.text
  }

  if (ext === 'docx') {
    const result = await mammoth.extractRawText({ buffer })
    return result.value
  }

  // txt, md, csv, json - just read as plain text
  return buffer.toString('utf-8')
}
