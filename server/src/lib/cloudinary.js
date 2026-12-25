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

export async function uploadImage(dataUrl, folder) {
  if (!cloudinaryConfigured) {
    throw new HttpError(503, 'Image hosting is not configured on the server.');
  }
  const result = await cloudinary.uploader.upload(dataUrl, {
    folder: `buna-coffee/${folder}`,
    resource_type: 'image',
    allowed_formats: ['jpg', 'png', 'webp', 'gif'],
  });
  return { url: result.secure_url, publicId: result.public_id };
}

// Best-effort cleanup. A failed delete must not block the database change.
export async function destroyImage(publicId) {
  if (!publicId || !cloudinaryConfigured) return;
  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: 'image' });
  } catch (err) {
    console.warn('Cloudinary cleanup failed:', publicId, err.message);
  }
}
