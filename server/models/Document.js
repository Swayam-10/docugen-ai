import mongoose from 'mongoose'
import { dbState, saveLocalDb } from '../config/db.js'

const sectionSchema = new mongoose.Schema({
  heading: { type: String, required: true },
  list: { type: Boolean, default: false },
  content: { type: mongoose.Schema.Types.Mixed, required: true },
})

const documentSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true },
    title: { type: String, required: true },
    type: { type: String, required: true },
    sections: [sectionSchema],
    wordCount: { type: Number, default: 0 },
    pages: { type: Number, default: 1 },
    rawText: { type: String, default: '' },
  },
  { timestamps: true }
)

const DocumentModel = mongoose.model('Document', documentSchema)

const seedDocuments = [
  {
    _id: 'seed-1',
    userId: 'seed-user',
    title: 'Project Requirements Specification',
    type: 'SRS',
    wordCount: 1286,
    pages: 6,
    sections: [
      { heading: '1. Introduction', list: false, content: 'This document provides a detailed description of the requirements for the AI Automation Platform.' },
      { heading: '2. Project Overview', list: false, content: 'The purpose of this project is to develop an AI-powered platform that automates document generation.' },
    ],
    rawText: '',
    createdAt: new Date('2024-05-26T10:30:00').toISOString(),
    updatedAt: new Date('2024-05-26T10:30:00').toISOString(),
  },
  {
    _id: 'seed-2',
    userId: 'seed-user',
    title: 'AI Automation Project Report',
    type: 'Project Report',
    wordCount: 940,
    pages: 4,
    sections: [
      { heading: 'Executive Summary', list: false, content: 'The AI automation initiative is on track, with core generation and export flows now functional.' },
      { heading: 'Progress Overview', list: false, content: 'Upload, generation, preview, and history flows are complete.' },
    ],
    rawText: '',
    createdAt: new Date('2024-05-26T09:15:00').toISOString(),
    updatedAt: new Date('2024-05-26T09:15:00').toISOString(),
  },
]

export const Document = {
  async findByUser(userId, { search = '', type = '' } = {}) {
    if (dbState.isMongo) {
      const query = { $or: [{ userId }, { userId: 'seed-user' }] }
      if (type && type !== 'All') query.type = type
      if (search) query.title = { $regex: search, $options: 'i' }
      return await DocumentModel.find(query).sort({ createdAt: -1 })
    } else {
      let docs = dbState.localData.documents.length === 0 ? seedDocuments : dbState.localData.documents
      docs = docs.filter((d) => d.userId === userId || d.userId === 'seed-user')
      if (type && type !== 'All') docs = docs.filter((d) => d.type === type)
      if (search) docs = docs.filter((d) => d.title.toLowerCase().includes(search.toLowerCase()))
      return docs.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    }
  },

  async findById(id) {
    if (dbState.isMongo) {
      return await DocumentModel.findById(id)
    } else {
      let docs = dbState.localData.documents.length === 0 ? seedDocuments : dbState.localData.documents
      return docs.find((d) => d._id === id || d.id === id) || null
    }
  },

  async create(docData) {
    if (dbState.isMongo) {
      return await DocumentModel.create(docData)
    } else {
      const newDoc = {
        _id: `doc_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
        ...docData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
      if (dbState.localData.documents.length === 0) {
        dbState.localData.documents = [...seedDocuments]
      }
      dbState.localData.documents.unshift(newDoc)
      saveLocalDb()
      return newDoc
    }
  },

  async updateById(id, patch) {
    if (dbState.isMongo) {
      return await DocumentModel.findByIdAndUpdate(id, patch, { new: true })
    } else {
      let docs = dbState.localData.documents.length === 0 ? seedDocuments : dbState.localData.documents
      const idx = docs.findIndex((d) => d._id === id || d.id === id)
      if (idx !== -1) {
        docs[idx] = { ...docs[idx], ...patch, updatedAt: new Date().toISOString() }
        dbState.localData.documents = docs
        saveLocalDb()
        return docs[idx]
      }
      return null
    }
  },

  async deleteById(id) {
    if (dbState.isMongo) {
      return await DocumentModel.findByIdAndDelete(id)
    } else {
      let docs = dbState.localData.documents.length === 0 ? seedDocuments : dbState.localData.documents
      dbState.localData.documents = docs.filter((d) => d._id !== id && d.id !== id)
      saveLocalDb()
      return true
    }
  },
}
