import { v2 as cloudinary } from 'cloudinary';

// Configure Cloudinary with server-side credentials
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

export const config = {
    api: {
        bodyParser: {
            sizeLimit: '10mb',
        },
    },
};

export default async function handler(req, res) {
    // Only allow POST
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    // Verify authentication via Supabase token
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Unauthorized - No token provided' });
    }

    const token = authHeader.split(' ')[1];

    // Verify token with Supabase
    try {
        const supabaseUrl = process.env.VITE_SUPABASE_URL;
        const supabaseKey = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;

        // Debug: Log env vars presence (not values for security)
        console.log('Supabase URL present:', !!supabaseUrl);
        console.log('Supabase Key present:', !!supabaseKey);

        if (!supabaseUrl || !supabaseKey) {
            console.error('Missing Supabase environment variables');
            return res.status(500).json({
                error: 'Server configuration error - Missing Supabase credentials',
                debug: { urlPresent: !!supabaseUrl, keyPresent: !!supabaseKey }
            });
        }

        const response = await fetch(`${supabaseUrl}/auth/v1/user`, {
            headers: {
                Authorization: `Bearer ${token}`,
                apikey: supabaseKey,
            },
        });

        if (!response.ok) {
            const errorBody = await response.text();
            console.error('Supabase auth failed:', response.status, errorBody);
            return res.status(401).json({
                error: 'Unauthorized - Invalid token',
                debug: { status: response.status, message: errorBody }
            });
        }

        console.log('Token verified successfully');
    } catch (error) {
        console.error('Auth verification error:', error);
        return res.status(401).json({
            error: 'Unauthorized - Token verification failed',
            debug: { message: error.message }
        });
    }

    // Get the base64 image and folder from request body
    const { image, folder = 'belinda_fc' } = req.body;

    if (!image) {
        return res.status(400).json({ error: 'No image provided' });
    }

    try {
        // Upload to Cloudinary using signed upload
        const result = await cloudinary.uploader.upload(image, {
            folder: folder,
            resource_type: 'image',
        });

        return res.status(200).json({
            secure_url: result.secure_url,
            public_id: result.public_id,
            width: result.width,
            height: result.height,
        });
    } catch (error) {
        console.error('Cloudinary upload error:', error);
        return res.status(500).json({ error: 'Failed to upload image' });
    }
}
