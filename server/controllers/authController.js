import bcrypt from 'bcryptjs'
import { User } from '../models/User.js'
import { generateToken } from '../middleware/authMiddleware.js'

export async function signup(req, res) {
  try {
    const { name, email, password } = req.body

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Please fill in all required fields' })
    }

    const existing = await User.findOne({ email })
    if (existing) {
      return res.status(400).json({ message: 'An account with this email already exists' })
    }

    const salt = await bcrypt.genSalt(10)
    const hashedPassword = await bcrypt.hash(password, salt)

    const newUser = await User.create({
      name,
      email,
      password: hashedPassword,
    })

    const userId = newUser._id || newUser.id
    const token = generateToken({ id: userId, email: newUser.email, name: newUser.name })

    res.status(201).json({
      token,
      user: {
        id: userId,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role || 'user',
      },
    })
  } catch (error) {
    res.status(500).json({ message: 'Signup failed', error: error.message })
  }
}

export async function login(req, res) {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password' })
    }

    const user = await User.findOne({ email })
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' })
    }

    let isMatch = false
    if (user.password.startsWith('$2a$') || user.password.startsWith('$2b$')) {
      isMatch = await bcrypt.compare(password, user.password)
    } else {
      isMatch = user.password === password
    }

    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' })
    }

    const userId = user._id || user.id
    const token = generateToken({ id: userId, email: user.email, name: user.name })

    res.json({
      token,
      user: {
        id: userId,
        name: user.name,
        email: user.email,
        role: user.role || 'user',
      },
    })
  } catch (error) {
    res.status(500).json({ message: 'Login failed', error: error.message })
  }
}

export async function getMe(req, res) {
  try {
    res.json({ user: req.user })
  } catch (error) {
    res.status(500).json({ message: 'Error fetching profile', error: error.message })
  }
}

export async function updateProfile(req, res) {
  try {
    const userId = req.user.id
    const { name, email } = req.body

    const updated = await User.updateById(userId, { name, email })
    res.json({
      user: {
        id: userId,
        name: updated ? updated.name : name,
        email: updated ? updated.email : email,
      },
    })
  } catch (error) {
    res.status(500).json({ message: 'Error updating profile', error: error.message })
  }
}
