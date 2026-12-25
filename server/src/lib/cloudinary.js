import { v2 as cloudinary } from 'cloudinary';
import { env, cloudinaryConfigured } from '../config/env.js';
import { HttpError } from './HttpError.js';

if (cloudinaryConfigured) {
  cloudinary.config({
    cloud_name: env.cloudinary.cloudName,
    api_key: env.cloudinary.apiKey,
    api_secret: env.cloudinary.apiSecret,
    secure: true,
  });
}

export async function uploadMedia(dataUrl, folder) {
  if (!cloudinaryConfigured) {
    throw new HttpError(503, 'Media hosting (Cloudinary) is not configured on the server. Paste a direct URL instead, or add Cloudinary keys in Render.');
  }
  const isVideo = dataUrl.startsWith('data:video/');
  const result = await cloudinary.uploader.upload(dataUrl, {
    folder: `buna-coffee/${folder}`,
    resource_type: isVideo ? 'video' : 'image',
    allowed_formats: isVideo ? ['mp4', 'webm', 'mov'] : ['jpg', 'png', 'webp', 'gif'],
  });
  return { url: result.secure_url, publicId: result.public_id, resourceType: isVideo ? 'video' : 'image' };
}

export const uploadImage = (dataUrl, folder) => uploadMedia(dataUrl, folder);

// Best-effort cleanup. A failed delete must not block the database change.
export async function destroyImage(publicId) {
  if (!publicId || !cloudinaryConfigured) return;
  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: 'image' });
  } catch (err) {
    console.warn('Cloudinary cleanup failed:', publicId, err.message);
  }
}
