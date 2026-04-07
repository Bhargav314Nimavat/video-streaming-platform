import dotenv from "dotenv"
import { v2 as cloudinary } from "cloudinary"
import fs from "fs"

dotenv.config({ path: './.env' });

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

const run = async () => {
    const file = './test-vid.mp4';
    fs.writeFileSync(file, 'dummy content to simulate a real video chunk stream buffer because upload_large might try to chunk it');

    try {
        console.log("Checking API Keys length:", {
            cloud: process.env.CLOUDINARY_CLOUD_NAME?.length,
            api: process.env.CLOUDINARY_API_KEY?.length,
            secret: process.env.CLOUDINARY_API_SECRET?.length
        });

        console.log("Starting upload...");
        const res = await cloudinary.uploader.upload(file, { resource_type: "raw" });
        console.log("SUCCESS:", res.url);
    } catch (e) {
        console.error("FAILED:", e);
    } finally {
        try { fs.unlinkSync(file); } catch (e) { }
    }
}

run();
