-- First, find the exhibition ID for 波光粼粼一如初心
-- Run this first to get the exhibition_id:
-- SELECT id, title_tw FROM exhibitions WHERE title_tw LIKE '%波光粼粼%';

-- Then insert photos into exhibition_photos table
-- Replace 'YOUR_EXHIBITION_ID' with the actual ID

-- Landscape photos first (16 photos), then portrait (2 photos)
INSERT INTO exhibition_photos (exhibition_id, image_url, dimensions) VALUES
('YOUR_EXHIBITION_ID', 'https://res.cloudinary.com/dlnsgtccy/image/upload/v1770062711/belinda_fc/exhibitions/2025-taichung/2.jpg', NULL),
('YOUR_EXHIBITION_ID', 'https://res.cloudinary.com/dlnsgtccy/image/upload/v1770062712/belinda_fc/exhibitions/2025-taichung/3.jpg', NULL),
('YOUR_EXHIBITION_ID', 'https://res.cloudinary.com/dlnsgtccy/image/upload/v1770062714/belinda_fc/exhibitions/2025-taichung/4.jpg', NULL),
('YOUR_EXHIBITION_ID', 'https://res.cloudinary.com/dlnsgtccy/image/upload/v1770062715/belinda_fc/exhibitions/2025-taichung/5.jpg', NULL),
('YOUR_EXHIBITION_ID', 'https://res.cloudinary.com/dlnsgtccy/image/upload/v1770062718/belinda_fc/exhibitions/2025-taichung/6.jpg', NULL),
('YOUR_EXHIBITION_ID', 'https://res.cloudinary.com/dlnsgtccy/image/upload/v1770062721/belinda_fc/exhibitions/2025-taichung/7.jpg', NULL),
('YOUR_EXHIBITION_ID', 'https://res.cloudinary.com/dlnsgtccy/image/upload/v1770062722/belinda_fc/exhibitions/2025-taichung/8.jpg', NULL),
('YOUR_EXHIBITION_ID', 'https://res.cloudinary.com/dlnsgtccy/image/upload/v1770062723/belinda_fc/exhibitions/2025-taichung/9.jpg', NULL),
('YOUR_EXHIBITION_ID', 'https://res.cloudinary.com/dlnsgtccy/image/upload/v1770062724/belinda_fc/exhibitions/2025-taichung/10.jpg', NULL),
('YOUR_EXHIBITION_ID', 'https://res.cloudinary.com/dlnsgtccy/image/upload/v1770062725/belinda_fc/exhibitions/2025-taichung/11.jpg', NULL),
('YOUR_EXHIBITION_ID', 'https://res.cloudinary.com/dlnsgtccy/image/upload/v1770062727/belinda_fc/exhibitions/2025-taichung/12.jpg', NULL),
('YOUR_EXHIBITION_ID', 'https://res.cloudinary.com/dlnsgtccy/image/upload/v1770062729/belinda_fc/exhibitions/2025-taichung/13.jpg', NULL),
('YOUR_EXHIBITION_ID', 'https://res.cloudinary.com/dlnsgtccy/image/upload/v1770062730/belinda_fc/exhibitions/2025-taichung/14.jpg', NULL),
('YOUR_EXHIBITION_ID', 'https://res.cloudinary.com/dlnsgtccy/image/upload/v1770062730/belinda_fc/exhibitions/2025-taichung/15.jpg', NULL),
('YOUR_EXHIBITION_ID', 'https://res.cloudinary.com/dlnsgtccy/image/upload/v1770062732/belinda_fc/exhibitions/2025-taichung/16.jpg', NULL),
('YOUR_EXHIBITION_ID', 'https://res.cloudinary.com/dlnsgtccy/image/upload/v1770062734/belinda_fc/exhibitions/2025-taichung/17.jpg', NULL),
('YOUR_EXHIBITION_ID', 'https://res.cloudinary.com/dlnsgtccy/image/upload/v1770062709/belinda_fc/exhibitions/2025-taichung/1.jpg', NULL),
('YOUR_EXHIBITION_ID', 'https://res.cloudinary.com/dlnsgtccy/image/upload/v1770062735/belinda_fc/exhibitions/2025-taichung/18.jpg', NULL);
