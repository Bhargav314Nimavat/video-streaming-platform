import dotenv from 'dotenv';
import { v2 as cloudinary } from 'cloudinary';
import fs from 'fs';

dotenv.config({ path: './.env' });

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

const testUpload = async () => {
    const testFile = './test-image.txt';
    fs.writeFileSync(testFile, 'hello world');

    try {
        console.log('Using Cloud Name:', process.env.CLOUDINARY_CLOUD_NAME ? process.env.CLOUDINARY_CLOUD_NAME : 'MISSING');
        const res = await cloudinary.uploader.upload(testFile, { resource_type: 'raw' });
        console.log('SUCCESS:', res.url);
    } catch (err) {
        console.error('CLOUDINARY ERROR OBJECT:', JSON.stringify(err, null, 2));
    } finally {
        fs.unlinkSync(testFile);
    }
};

testUpload();
