import { v2 as cloudinary } from "cloudinary"
import fs from "fs"


cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

const uploadOnCloudinary = async (localFilePath, resourceType = "auto") => {
    try {
        if (!localFilePath) return null;

        // Standard upload handles up to 100MB video automatically and properly returns the Promise
        const response = await cloudinary.uploader.upload(localFilePath, {
            resource_type: resourceType
        });

        // file has been uploaded successfully
        try { if (fs.existsSync(localFilePath)) fs.unlinkSync(localFilePath); } catch (e) { }
        return response;

    } catch (error) {
        const errObj = error?.error || error;
        const errorMsg = typeof errObj === 'string' ? errObj : (errObj?.message || JSON.stringify(errObj));
        console.error("CLOUDINARY UPLOAD ERROR (resourceType: " + resourceType + "):", errorMsg);
        try { if (fs.existsSync(localFilePath)) fs.unlinkSync(localFilePath); } catch (e) { }
        throw new Error("Cloudinary Error: " + errorMsg);
    }
}

const deleteFromCloudinary = async (publicId, resourceType = "image") => {
    try {
        if (!publicId) return null
        const result = await cloudinary.uploader.destroy(publicId, {
            resource_type: resourceType
        })
        return result
    } catch (error) {
        console.error("Error deleting asset from Cloudinary:", error)
        return null
    }
}

export { uploadOnCloudinary, deleteFromCloudinary }