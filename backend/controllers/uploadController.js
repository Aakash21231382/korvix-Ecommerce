const cloudinary = require("../config/cloudinary");
const streamifier = require("streamifier");

const uploadToCloudinary = (file, folder = "ecommerce") => {
    return new Promise((resolve, reject) => {

        const stream = cloudinary.uploader.upload_stream(
            {
                folder,
                resource_type: "image"
            },
            (error, result) => {

                if (error) {
                    return reject(error);
                }

                resolve(result);
            }
        );

        streamifier.createReadStream(file.buffer).pipe(stream);

    });
};

// ================= SINGLE IMAGE =================

const uploadSingleImage = async (req, res) => {

    try {

        if (!req.file) {

            return res.status(400).json({
                success: false,
                message: "No image uploaded"
            });

        }

        const result = await uploadToCloudinary(req.file);

        return res.status(200).json({

            success: true,

            message: "Image uploaded successfully",

            data: {

                url: result.secure_url,

                public_id: result.public_id

            }

        });

    } catch (error) {

        console.error(error);

        return res.status(500).json({

            success: false,

            message: error.message

        });

    }

};

// ================= MULTIPLE IMAGES =================

const uploadMultipleImages = async (req, res) => {

    try {

        if (!req.files || req.files.length === 0) {

            return res.status(400).json({

                success: false,

                message: "No images uploaded"

            });

        }

        const uploadedImages = [];

        for (const file of req.files) {

            const result = await uploadToCloudinary(file);

            uploadedImages.push({

                url: result.secure_url,

                public_id: result.public_id

            });

        }

        return res.status(200).json({

            success: true,

            message: "Images uploaded successfully",

            data: uploadedImages

        });

    } catch (error) {

        console.error(error);

        return res.status(500).json({

            success: false,

            message: error.message

        });

    }

};

module.exports = {

    uploadSingleImage,

    uploadMultipleImages

};