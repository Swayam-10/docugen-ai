import express from 'express'
import { chatAI, getChats, clearChats, summarizeText, refineSection } from '../controllers/aiController.js'
import { protect } from '../middleware/authMiddleware.js'

const router = express.Router()

router.post('/chat', protect, chatAI)
router.get('/chats', protect, getChats)
router.delete('/chats', protect, clearChats)
router.post('/summarize', protect, summarizeText)
router.post('/refine', protect, refineSection)

export default router
