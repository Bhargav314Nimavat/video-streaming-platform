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
    fs.writeFileSync(file, 'dummy video content');

    try {
        console.log("Starting upload_large...");
        const res = await cloudinary.uploader.upload_large(file, { resource_type: "video", chunk_size: 6000000 });
        console.log("SUCCESS. URL exists?", !!res.url);
        console.log(res);
    } catch (e) {
        console.error("FAILED:", e);
    } finally {
        try { fs.unlinkSync(file); } catch (e) { }
    }
}

run();
