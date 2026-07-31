import multer from 'multer'

const ALLOWED_MIME = [
  'text/plain',
  'text/markdown',
  'text/csv',
  'application/json',
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // .docx
]

const storage = multer.memoryStorage()

function fileFilter(req, file, cb) {
  // Some browsers send text/plain for .md/.csv, so also allow by extension
  // just in case the mimetype comes through weird.
  const okExt = /\.(txt|md|csv|json|pdf|docx)$/i.test(file.originalname)
  if (ALLOWED_MIME.includes(file.mimetype) || okExt) {
    cb(null, true)
  } else {
    cb(new Error(`Unsupported file type: ${file.mimetype || file.originalname}`))
  }
}

export const upload = multer({
  storage,
  limits: { fileSize: 20 * 1024 * 1024 }, // 20MB, matches frontend copy
  fileFilter,
})
