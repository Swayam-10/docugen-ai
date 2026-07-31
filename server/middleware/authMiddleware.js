import jwt from 'jsonwebtoken'
import { User } from '../models/User.js'

const JWT_SECRET = process.env.JWT_SECRET || 'docugen_super_secret_jwt_key_2026'

export async function protect(req, res, next) {
  let token

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1]
  }

  if (!token) {
    // Guest fallback user for public browsing if no token provided
    req.user = { id: 'guest-user', name: 'Guest User', email: 'guest@docugen.ai' }
    return next()
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET)
    const found = await User.findOne({ id: decoded.id })

    if (found) {
      req.user = { id: found._id || found.id, name: found.name, email: found.email, role: found.role }
    } else {
      req.user = { id: decoded.id, name: decoded.name || 'User', email: decoded.email || 'user@docugen.ai' }
    }

    next()
  } catch (error) {
    return res.status(401).json({ message: 'Not authorized, token invalid or expired' })
  }
}

export function generateToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' })
}
