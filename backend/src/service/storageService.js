import supabase from '../config/db.js';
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

    // Subir el archivo
    const { data, error } = await supabase.storage
      .from(bucketName)
      .upload(`libros/${fileName}`, fileBuffer, {
        contentType: 'image/jpeg',
        upsert: true,
      });

    if (error) throw error;

    // Obtener la URL pública
    const { data: publicURL } = supabase.storage.from(bucketName).getPublicUrl(data.path);

    return publicURL.publicUrl;
  } catch (err) {
    console.error('Error subiendo imagen:', err.message);
    throw new Error('Error al subir la imagen a Supabase Storage');
  }
};

export const eliminarBookImage = async (fileName, bucketName = 'book_images') => {
  try {
    const { error } = await supabase.storage.from(bucketName).remove([`libros/${fileName}`]);
    if (error) throw error;
    console.log(`Imagen ${fileName} eliminada correctamente`);
  } catch (err) {
    console.error('Error al eliminar imagen:', err.message);
  }
};
