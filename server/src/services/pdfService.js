import PDFDocument from 'pdfkit'

// Builds a PDF for a generated document and streams it straight to the
// response - no temp files on disk. `res` is an Express response object
// with the headers already set by the route handler.
export function streamDocumentPdf(doc, res) {
  const pdf = new PDFDocument({ margin: 56, size: 'A4' })
  pdf.pipe(res)

  pdf.font('Helvetica-Bold').fontSize(20).text(doc.title)
  pdf.moveDown(0.3)

  pdf
    .font('Helvetica')
    .fontSize(10)
    .fillColor('#666')
    .text(`${doc.type}  ·  ${doc.wordCount} words  ·  ${doc.pages} pages`)
  pdf.fillColor('#000')
  pdf.moveDown(1)

  doc.sections.forEach((section) => {
    pdf.font('Helvetica-Bold').fontSize(13).text(section.heading)
    pdf.moveDown(0.3)
    pdf.font('Helvetica').fontSize(11)

    if (section.list && Array.isArray(section.content)) {
      section.content.forEach((item) => {
        pdf.text(`•  ${item}`, { indent: 10 })
      })
    } else {
      pdf.text(section.content || '')
    }

    pdf.moveDown(1)
  })

  pdf.end()
}
