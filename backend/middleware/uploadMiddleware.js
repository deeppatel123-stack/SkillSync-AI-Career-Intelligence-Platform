const path = require('path');
const multer = require('multer');

const resumeDirectory = path.resolve(process.env.RESUME_DIRECTORY || path.join(__dirname, '..', 'uploads', 'resumes'));
const signatures = {
  '.pdf': Buffer.from('%PDF-'),
  '.doc': Buffer.from('d0cf11e0a1b11ae1', 'hex'),
  '.docx': Buffer.from('504b0304', 'hex'),
};

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, fields: 12, files: 1, fieldSize: 16 * 1024, parts: 13 },
}).single('resume');

function uploadResume(req, res, next) {
  upload(req, res, (error) => {
    if (error instanceof multer.MulterError) {
      return res.status(error.code === 'LIMIT_FILE_SIZE' ? 413 : 400)
        .json({ success: false, message: 'Upload one résumé of 5 MB or less.' });
    }
    if (error) return res.status(400).json({ success: false, message: 'The upload could not be read.' });
    if (req.file) {
      const extension = path.extname(req.file.originalname).toLowerCase();
      const signature = signatures[extension];
      if (!signature || !req.file.buffer.subarray(0, signature.length).equals(signature)) {
        return res.status(400).json({ success: false, message: 'Choose a valid PDF, DOC, or DOCX file.' });
      }
      req.file.extension = extension;
    }
    next();
  });
}

module.exports = { uploadResume, resumeDirectory };
