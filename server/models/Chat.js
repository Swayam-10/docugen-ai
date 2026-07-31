import mongoose from 'mongoose'
import { dbState, saveLocalDb } from '../config/db.js'

const messageSchema = new mongoose.Schema({
  id: { type: String, required: true },
  role: { type: String, enum: ['user', 'assistant'], required: true },
  text: { type: String, required: true },
  time: { type: String, required: true },
})

const chatSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true },
    title: { type: String, default: 'New Chat' },
    messages: [messageSchema],
  },
  { timestamps: true }
)

const ChatModel = mongoose.model('Chat', chatSchema)

export const Chat = {
  async findByUser(userId) {
    if (dbState.isMongo) {
      return await ChatModel.find({ userId }).sort({ updatedAt: -1 })
    } else {
      return (dbState.localData.chats || [])
        .filter((c) => c.userId === userId)
        .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
    }
  },

  async findById(id) {
    if (dbState.isMongo) {
      return await ChatModel.findById(id)
    } else {
      return (dbState.localData.chats || []).find((c) => c._id === id || c.id === id) || null
    }
  },

  async create(chatData) {
    if (dbState.isMongo) {
      return await ChatModel.create(chatData)
    } else {
      const newChat = {
        _id: `chat_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
        ...chatData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
      if (!dbState.localData.chats) dbState.localData.chats = []
      dbState.localData.chats.unshift(newChat)
      saveLocalDb()
      return newChat
    }
  },

  async updateById(id, patch) {
    if (dbState.isMongo) {
      return await ChatModel.findByIdAndUpdate(id, patch, { new: true })
    } else {
      if (!dbState.localData.chats) dbState.localData.chats = []
      const idx = dbState.localData.chats.findIndex((c) => c._id === id || c.id === id)
      if (idx !== -1) {
        dbState.localData.chats[idx] = { ...dbState.localData.chats[idx], ...patch, updatedAt: new Date().toISOString() }
        saveLocalDb()
        return dbState.localData.chats[idx]
      }
      return null
    }
  },

  async deleteAllByUser(userId) {
    if (dbState.isMongo) {
      return await ChatModel.deleteMany({ userId })
    } else {
      if (!dbState.localData.chats) dbState.localData.chats = []
      dbState.localData.chats = dbState.localData.chats.filter((c) => c.userId !== userId)
      saveLocalDb()
      return true
    }
  },
}
