/**
 * Batch upload exhibition photos to Cloudinary
 * Run with: node scripts/upload-exhibition-photos.mjs
 */

import { v2 as cloudinary } from 'cloudinary';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import sharp from 'sharp';
import dotenv from 'dotenv';

// Load environment variables from .env file
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configure Cloudinary
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

const PHOTO_FOLDER = path.resolve(__dirname, '../../upload_images/202501 Taichung');
const CLOUDINARY_FOLDER = 'belinda_fc/exhibitions/2025-taichung';

async function getImageDimensions(filePath) {
    const metadata = await sharp(filePath).metadata();
    return {
        width: metadata.width,
        height: metadata.height,
        isLandscape: metadata.width > metadata.height,
    };
}

async function uploadImage(filePath, publicId) {
    try {
        const result = await cloudinary.uploader.upload(filePath, {
            folder: CLOUDINARY_FOLDER,
            public_id: publicId,
            resource_type: 'image',
            overwrite: true,
        });
        return result;
    } catch (error) {
        console.error(`Failed to upload ${filePath}:`, error.message);
        throw error;
    }
}

async function main() {
    // Check if folder exists
    if (!fs.existsSync(PHOTO_FOLDER)) {
        console.error(`Folder not found: ${PHOTO_FOLDER}`);
        process.exit(1);
    }

    // Get all numbered jpg files
    const files = fs.readdirSync(PHOTO_FOLDER)
        .filter(f => /^\d+\.jpg$/i.test(f))
        .sort((a, b) => parseInt(a) - parseInt(b));

    console.log(`Found ${files.length} photos to upload`);

    const landscapeUrls = [];
    const portraitUrls = [];

    for (const file of files) {
        const filePath = path.join(PHOTO_FOLDER, file);
        const publicId = file.replace('.jpg', '');

        console.log(`Processing ${file}...`);

        // Get dimensions
        const { isLandscape, width, height } = await getImageDimensions(filePath);
        console.log(`  Dimensions: ${width}x${height} (${isLandscape ? 'Landscape' : 'Portrait'})`);

        // Upload
        console.log(`  Uploading to Cloudinary...`);
        const result = await uploadImage(filePath, publicId);
        console.log(`  Uploaded: ${result.secure_url}`);

        // Sort into arrays
        if (isLandscape) {
            landscapeUrls.push(result.secure_url);
        } else {
            portraitUrls.push(result.secure_url);
        }
    }

    console.log('\n=== UPLOAD COMPLETE ===\n');
    console.log(`Landscape photos: ${landscapeUrls.length}`);
    console.log(`Portrait photos: ${portraitUrls.length}`);

    console.log('\n=== LANDSCAPE URLS ===');
    landscapeUrls.forEach((url, i) => console.log(`${i + 1}. ${url}`));

    console.log('\n=== PORTRAIT URLS ===');
    portraitUrls.forEach((url, i) => console.log(`${i + 1}. ${url}`));

    // Output for database update
    console.log('\n=== DATABASE UPDATE SQL ===');
    const allUrls = [...landscapeUrls, ...portraitUrls];
    console.log(`
UPDATE exhibitions 
SET installation_images = ARRAY[${allUrls.map(u => `'${u}'`).join(', ')}]
WHERE title LIKE '%波光粼粼%' OR title_tw LIKE '%波光粼粼%';
    `);
}

main().catch(console.error);
