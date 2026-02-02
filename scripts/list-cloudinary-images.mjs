/**
 * List uploaded exhibition photos from Cloudinary
 */

import { v2 as cloudinary } from 'cloudinary';

// Configure Cloudinary
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

const CLOUDINARY_FOLDER = 'belinda_fc/exhibitions/2025-taichung';

async function main() {
    try {
        // List all resources in the folder
        const result = await cloudinary.api.resources({
            type: 'upload',
            prefix: CLOUDINARY_FOLDER,
            max_results: 50,
        });

        console.log(`Found ${result.resources.length} images\n`);

        const landscapeUrls = [];
        const portraitUrls = [];

        // Sort by filename number
        const sorted = result.resources.sort((a, b) => {
            const numA = parseInt(a.public_id.split('/').pop());
            const numB = parseInt(b.public_id.split('/').pop());
            return numA - numB;
        });

        for (const resource of sorted) {
            const isLandscape = resource.width > resource.height;
            console.log(`${resource.public_id}: ${resource.width}x${resource.height} (${isLandscape ? 'Landscape' : 'Portrait'})`);
            console.log(`  URL: ${resource.secure_url}`);

            if (isLandscape) {
                landscapeUrls.push(resource.secure_url);
            } else {
                portraitUrls.push(resource.secure_url);
            }
        }

        console.log('\n=== SORTED URLS (Landscape first, then Portrait) ===\n');
        const allUrls = [...landscapeUrls, ...portraitUrls];
        allUrls.forEach((url, i) => console.log(`${i + 1}. ${url}`));

        console.log('\n=== SQL UPDATE COMMAND ===\n');
        console.log(`UPDATE exhibitions`);
        console.log(`SET installation_images = ARRAY[`);
        console.log(allUrls.map(u => `  '${u}'`).join(',\n'));
        console.log(`]`);
        console.log(`WHERE title_tw LIKE '%波光粼粼%';`);

    } catch (error) {
        console.error('Error:', error.message);
    }
}

main();
