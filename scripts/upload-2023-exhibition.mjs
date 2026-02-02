import { v2 as cloudinary } from 'cloudinary';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configure Cloudinary
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

const EXHIBITION_ID = '2bc9a0f4-aa8e-4ba2-a52f-ea327fc5da19';
const SOURCE_DIR = path.join(__dirname, '../../upload_images/202401 Taichung');
const CLOUDINARY_FOLDER = 'belinda_fc/exhibitions/2023-taichung';

async function uploadPhotos() {
    try {
        console.log(`Reading files from ${SOURCE_DIR}...`);
        const files = fs.readdirSync(SOURCE_DIR)
            .filter(file => file.toLowerCase().endsWith('.jpg') && file.toLowerCase() !== 'flyer.jpg');

        console.log(`Found ${files.length} images to upload.`);

        // Sort files to have consistent order
        files.sort();

        let sqlValues = [];

        for (let i = 0; i < files.length; i++) {
            const file = files[i];
            const filePath = path.join(SOURCE_DIR, file);

            console.log(`[${i + 1}/${files.length}] Uploading ${file}...`);

            const result = await cloudinary.uploader.upload(filePath, {
                folder: CLOUDINARY_FOLDER,
                use_filename: true,
                unique_filename: true
            });

            // Dimensions format: "Height * Width"
            const dimensions = `${result.height} * ${result.width}`;

            // Escape single quotes in URL just in case
            const safeUrl = result.secure_url.replace(/'/g, "''");

            sqlValues.push(`('${EXHIBITION_ID}', '${safeUrl}', '${dimensions}', ${i})`);
        }

        const sql = `
INSERT INTO exhibition_photos (exhibition_id, image_url, dimensions, sort_order)
VALUES 
${sqlValues.join(',\n')};
`;

        const outputPath = path.join(__dirname, '../insert_2023_photos.sql');
        fs.writeFileSync(outputPath, sql);
        console.log(`SQL written to ${outputPath}`);

    } catch (error) {
        console.error('Error:', error);
    }
}

uploadPhotos();
