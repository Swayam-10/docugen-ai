import { jsPDF } from 'jspdf'

function sectionsToPlainText(doc) {
  const lines = [doc.title, `Type: ${doc.type}`, '']
  doc.sections.forEach((sec) => {
    lines.push(sec.heading.toUpperCase())
    if (sec.list) {
      sec.content.forEach((item) => lines.push(`- ${item}`))
    } else {
      lines.push(sec.content)
    }
    lines.push('')
  })
  return lines.join('\n')
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

export function downloadAsTxt(doc) {
  const text = sectionsToPlainText(doc)
  downloadBlob(new Blob([text], { type: 'text/plain;charset=utf-8' }), `${doc.title}.txt`)
}

export function downloadAsPdf(doc) {
  const pdf = new jsPDF({ unit: 'pt', format: 'a4' })
  const marginX = 56
  const pageWidth = pdf.internal.pageSize.getWidth()
  const pageHeight = pdf.internal.pageSize.getHeight()
  const maxWidth = pageWidth - marginX * 2
  let y = 64

  const ensureRoom = (needed) => {
    if (y + needed > pageHeight - 56) {
      pdf.addPage()
      y = 64
    }
  }

  pdf.setFont('helvetica', 'bold')
  pdf.setFontSize(18)
  const titleLines = pdf.splitTextToSize(doc.title, maxWidth)
  pdf.text(titleLines, marginX, y)
  y += titleLines.length * 22 + 4

  pdf.setFont('helvetica', 'normal')
  pdf.setFontSize(10)
  pdf.setTextColor(120)
  pdf.text(`Type: ${doc.type}  ·  ${doc.wordCount} words  ·  ${doc.pages} pages`, marginX, y)
  y += 24
  pdf.setTextColor(20)

  doc.sections.forEach((sec) => {
    ensureRoom(28)
    pdf.setFont('helvetica', 'bold')
    pdf.setFontSize(13)
    pdf.text(sec.heading, marginX, y)
    y += 18

    pdf.setFont('helvetica', 'normal')
    pdf.setFontSize(11)

    if (sec.list) {
      sec.content.forEach((item) => {
        const lines = pdf.splitTextToSize(`•  ${item}`, maxWidth)
        ensureRoom(lines.length * 15)
        pdf.text(lines, marginX, y)
        y += lines.length * 15 + 4
      })
    } else {
      const lines = pdf.splitTextToSize(sec.content, maxWidth)
      ensureRoom(lines.length * 15)
      pdf.text(lines, marginX, y)
      y += lines.length * 15
    }
    y += 16
  })

  pdf.save(`${doc.title}.pdf`)
}

export { sectionsToPlainText }
