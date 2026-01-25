// Cloudinary configuration - Secure upload via API
// All credentials are kept server-side, never exposed to browser

import { supabase } from "@/integrations/supabase/client";

export interface CloudinaryUploadResult {
  secure_url: string;
  public_id: string;
  width: number;
  height: number;
}

/**
 * Convert file to base64 for API upload
 */
const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });
};

/**
 * Upload an image to Cloudinary via secure server-side API
 * Requires user to be authenticated
 * @param file - The file to upload
 * @param folder - Optional folder path in Cloudinary
 * @returns Promise with the upload result containing secure_url
 */
export const uploadToCloudinary = async (
  file: File,
  folder: string = "belinda_fc"
): Promise<CloudinaryUploadResult> => {
  // Get current session token
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    throw new Error("Authentication required for upload");
  }

  // Convert file to base64
  const base64Image = await fileToBase64(file);

  try {
    const response = await fetch("/api/upload", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${session.access_token}`,
      },
      body: JSON.stringify({
        image: base64Image,
        folder: folder,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("Upload API error:", data);
      throw new Error(data.error || "Failed to upload image");
    }

    return {
      secure_url: data.secure_url,
      public_id: data.public_id,
      width: data.width,
      height: data.height,
    };
  } catch (error) {
    console.error("Upload error:", error);
    throw error;
  }
};

/**
 * Delete an image from Cloudinary
 * Note: This requires server-side implementation
 */
export const deleteFromCloudinary = async (publicId: string): Promise<void> => {
  console.warn("Cloudinary deletion requires server-side implementation");
};
