import { Document } from '../models/Document.js'

export async function getStats(req, res) {
  try {
    const userId = req.user.id
    const docs = await Document.findByUser(userId)

    const totalDocuments = docs.length
    const totalWords = docs.reduce((acc, d) => acc + (d.wordCount || 0), 0)
    const totalPages = docs.reduce((acc, d) => acc + (d.pages || 1), 0)
    const averageWordCount = totalDocuments > 0 ? Math.round(totalWords / totalDocuments) : 0

    const typeCounts = docs.reduce((acc, d) => {
      acc[d.type] = (acc[d.type] || 0) + 1
      return acc
    }, {})

    res.json({
      totalDocuments,
      totalWords,
      totalPages,
      averageWordCount,
      typeCounts,
      recentDocuments: docs.slice(0, 5),
    })
  } catch (error) {
    res.status(500).json({ message: 'Failed to compute stats', error: error.message })
  }
}
