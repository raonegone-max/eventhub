
const multer = require('multer')

const allowedMimeTypes = [
    'image/jpeg',
    'image/png',
    'image/webp'
]

const upload = multer({
    storage: multer.memoryStorage(),

    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 1
    },

    fileFilter: (req, file, callback) => {
        if (!allowedMimeTypes.includes(file.mimetype)) {
            return callback(
                new Error('Only JPG, PNG, and WEBP banner images are allowed.')
            )
        }

        callback(null, true)
    }
})

function uploadEventBanner(req, res, next) {
    upload.single('banner')(req, res, error => {
        if (!error) return next()

        if (error instanceof multer.MulterError) {
            if (error.code === 'LIMIT_FILE_SIZE') {
                return res.status(400).json({
                    message: 'Banner image must be 5 MB or smaller.'
                })
            }

            return res.status(400).json({
                message: error.message
            })
        }

        return res.status(400).json({
            message: error.message || 'Unable to process banner image.'
        })
    })
}

module.exports = {
    uploadEventBanner
}
