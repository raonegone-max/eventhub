
const { v2: cloudinary } = require('cloudinary');

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true
});

const uploadImage = (buffer) => {
    return new Promise((resolve, reject) => {
        if (!buffer) {
            return reject(new Error('No image buffer provided'));
        }

        const stream = cloudinary.uploader.upload_stream(
            {
                folder: 'eventhub/event-banners',
                resource_type: 'image'
            },
            (error, result) => {
                if (error) {
                    console.error('\n========== CLOUDINARY ERROR ==========');

                    console.error('Message:', error.message);
                    console.error('HTTP Code:', error.http_code);
                    console.error('Error name:', error.name);

                    console.error(
                        'Full error properties:',
                        Object.getOwnPropertyNames(error)
                    );

                    console.error(
                        'Nested error:',
                        error.error || error.response || 'Not available'
                    );

                    console.error(
                        'Complete error:',
                        JSON.stringify(
                            error,
                            Object.getOwnPropertyNames(error),
                            2
                        )
                    );

                    console.error('======================================\n');

                    return reject(error);
                }

                console.log('Cloudinary upload successful');
                console.log('Image URL:', result.secure_url);

                resolve(result);
            }
        );

        stream.end(buffer);
    });
};

const deleteImage = async (publicId) => {
    if (!publicId) return null;

    return cloudinary.uploader.destroy(publicId, {
        resource_type: 'image'
    });
};

// Test API authentication
const testCloudinary = async () => {
    try {
        const result = await cloudinary.api.ping();

        console.log('Cloudinary API authentication successful:', result);

        return true;
    } catch (error) {
        console.error('Cloudinary API authentication failed:', {
            message: error.message,
            http_code: error.http_code,
            details: error.error || error.response
        });

        return false;
    }
};

module.exports = {
    cloudinary,
    uploadImage,
    deleteImage,
    testCloudinary
};
