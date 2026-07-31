import mongoose from 'mongoose'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const DB_FILE = path.join(__dirname, '../data/local_db.json')

export const dbState = {
  isMongo: false,
  localData: {
    users: [],
    documents: [],
    chats: [],
  },
}

export function loadLocalDb() {
  try {
    const dir = path.dirname(DB_FILE)
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, 'utf-8')
      dbState.localData = JSON.parse(raw)
    } else {
      saveLocalDb()
    }
  } catch (err) {
    console.error('Error loading local database fallback:', err.message)
  }
}

export function saveLocalDb() {
  try {
    const dir = path.dirname(DB_FILE)
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
    fs.writeFileSync(DB_FILE, JSON.stringify(dbState.localData, null, 2))
  } catch (err) {
    console.error('Error saving local database fallback:', err.message)
  }
}

export async function connectDB() {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/docugen_ai'
  loadLocalDb()

  try {
    mongoose.set('strictQuery', false)
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 3000,
    })
    dbState.isMongo = true
    console.log(`[Database] MongoDB connected successfully to ${uri}`)
  } catch (err) {
    dbState.isMongo = false
    console.warn(`[Database] MongoDB not reachable (${err.message}). Using local database engine fallback (data stored in server/data/local_db.json).`)
  }
}
