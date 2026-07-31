import mongoose from 'mongoose'
import { dbState, saveLocalDb } from '../config/db.js'

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, default: 'user' },
  },
  { timestamps: true }
)

const UserModel = mongoose.model('User', userSchema)

export const User = {
  async findOne({ email, id }) {
    if (dbState.isMongo) {
      if (email) return await UserModel.findOne({ email: email.toLowerCase() })
      if (id) return await UserModel.findById(id)
    } else {
      if (email) return dbState.localData.users.find((u) => u.email.toLowerCase() === email.toLowerCase()) || null
      if (id) return dbState.localData.users.find((u) => u._id === id || u.id === id) || null
    }
  },

  async create({ name, email, password, role = 'user' }) {
    if (dbState.isMongo) {
      return await UserModel.create({ name, email: email.toLowerCase(), password, role })
    } else {
      const newUser = {
        _id: `usr_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
        name,
        email: email.toLowerCase(),
        password,
        role,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
      dbState.localData.users.push(newUser)
      saveLocalDb()
      return newUser
    }
  },

  async updateById(id, patch) {
    if (dbState.isMongo) {
      return await UserModel.findByIdAndUpdate(id, patch, { new: true })
    } else {
      const idx = dbState.localData.users.findIndex((u) => u._id === id || u.id === id)
      if (idx !== -1) {
        dbState.localData.users[idx] = { ...dbState.localData.users[idx], ...patch, updatedAt: new Date().toISOString() }
        saveLocalDb()
        return dbState.localData.users[idx]
      }
      return null
    }
  },
}
