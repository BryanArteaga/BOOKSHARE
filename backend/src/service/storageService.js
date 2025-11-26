import { supabaseAdmin } from '../config/supabaseAdmin.js';
import fs from 'fs';

/**
 * @param {string}
 * @param {string} 
 * @param {string}
 * @returns {Promise<string>}
 */
export const subirBookImage = async (filePath, fileName, bucketName = 'book_images') => {
  try {
    const fileBuffer = fs.readFileSync(filePath);

    const { data, error } = await supabaseAdmin.storage
      .from(bucketName)
      .upload(`libros/${fileName}`, fileBuffer, {
        upsert: true,
        contentType: "image/jpeg"
      });

    if (error) throw error;

    const { data: signed } = await supabaseAdmin.storage
      .from(bucketName)
      .createSignedUrl(data.path, 60 * 60 * 24 * 7);

    return signed.signedUrl;

  } catch (err) {
    console.error('Error al subir imagen:', err.message);
    throw new Error("Error al subir la imagen a Supabase Storage");
  }
};

export const eliminarBookImage = async (fileName, bucketName = 'book_images') => {
  try {
    const { error } = await supabaseAdmin.storage.from(bucketName).remove([`libros/${fileName}`]);
    if (error) throw error;
  } catch (err) {
    console.error('Error al eliminar imagen:', err.message);
  }
};
