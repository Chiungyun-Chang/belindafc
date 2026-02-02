/**
 * Generate SQL for updating exhibition images
 */

import { v2 as cloudinary } from 'cloudinary';
import fs from 'fs';

// Configure Cloudinary
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

const CLOUDINARY_FOLDER = 'belinda_fc/exhibitions/2025-taichung';

async function main() {
    try {
        const result = await cloudinary.api.resources({
            type: 'upload',
            prefix: CLOUDINARY_FOLDER,
            max_results: 50,
        });

        const landscapeUrls = [];
        const portraitUrls = [];

        const sorted = result.resources.sort((a, b) => {
            const numA = parseInt(a.public_id.split('/').pop()) || 0;
            const numB = parseInt(b.public_id.split('/').pop()) || 0;
            return numA - numB;
        });

        for (const resource of sorted) {
            const isLandscape = resource.width > resource.height;
            if (isLandscape) {
                landscapeUrls.push(resource.secure_url);
            } else {
                portraitUrls.push(resource.secure_url);
            }
        }

        // Landscape first, then portrait
        const allUrls = [...landscapeUrls, ...portraitUrls];

        const sql = `-- Update exhibition installation images
-- Landscape photos: ${landscapeUrls.length}, Portrait photos: ${portraitUrls.length}

UPDATE exhibitions 
SET installation_images = ARRAY[
${allUrls.map(u => `  '${u}'`).join(',\n')}
]
WHERE title_tw LIKE '%波光粼粼%';
`;

        // Write to file
        fs.writeFileSync('update_exhibition_images.sql', sql);
        console.log('SQL written to update_exhibition_images.sql');
        console.log(`Total images: ${allUrls.length} (${landscapeUrls.length} landscape, ${portraitUrls.length} portrait)`);

    } catch (error) {
        console.error('Error:', error.message);
    }
}

main();
