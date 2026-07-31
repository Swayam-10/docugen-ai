import express from 'express'
import { getStats } from '../controllers/statController.js'
import { protect } from '../middleware/authMiddleware.js'

const router = express.Router()

router.get('/', protect, getStats)

export default router
