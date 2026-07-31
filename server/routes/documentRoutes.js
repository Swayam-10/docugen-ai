import express from 'express'
import {
  getDocuments,
  getDocumentById,
  createDocument,
  updateDocument,
  deleteDocument,
  generateDocument,
} from '../controllers/documentController.js'
import { protect } from '../middleware/authMiddleware.js'

const router = express.Router()

router.get('/', protect, getDocuments)
router.get('/:id', protect, getDocumentById)
router.post('/', protect, createDocument)
router.put('/:id', protect, updateDocument)
router.delete('/:id', protect, deleteDocument)
router.post('/generate', protect, generateDocument)

export default router
