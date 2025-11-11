import supabase from '../config/db.js';
import path from 'path';
import { subirBookImage, eliminarBookImage } from '../service/storageService.js';
import { libroSchema } from '../schemas/libroSchema.js';

export const crearLibro = async (req, res) => {
  try {
    const { titulo, autor, materia, estado, descripcion, disponible, id_usuario } = req.body;

    const { error } = libroSchema.validate({
      titulo,
      autor,
      materia,
      estado,
      descripcion,
      foto: req.file || null,
      disponible: disponible !== undefined ? disponible === 'true' : true,
      id_usuario,
    });

    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const { data: existente, error: checkError } = await supabase
      .from('libro')
      .select('id_libro')
      .eq('id_usuario', id_usuario)
      .eq('titulo', titulo)
      .eq('autor', autor)
      .maybeSingle();

    if (checkError) throw checkError;
    if (existente) {
      return res.status(400).json({
        error: 'Ya tienes un libro con el mismo título y autor registrado.',
      });
    }

    let foto_url = null;
    if (req.file?.path) {
      const fileName = `${Date.now()}_${path.basename(req.file.originalname)}`;
      foto_url = await subirBookImage(req.file.path, fileName);
    }
    const { data, error: insertError } = await supabase
      .from('libro')
      .insert([
        {
          titulo,
          autor,
          materia,
          estado,
          descripcion,
          foto_url,
          disponible: disponible !== undefined ? disponible === 'true' : true,
          fecha_publicacion: new Date(),
          id_usuario,
        },
      ])
      .select();

    if (insertError) throw insertError;

    res.status(201).json({
      message: 'Libro creado correctamente',
      libro: data[0],
    });
  } catch (error) {
    console.error('Error al crear libro:', error.message);
    res.status(500).json({ error: error.message });
  }
};


export const obtenerLibro = async (req, res) => {
  try {
    const { titulo, autor, materia, estado, disponible, id_usuario } = req.query;

    let query = supabase.from('libro').select('*');

    if (titulo) query = query.ilike('titulo', `%${titulo}%`);
    if (autor) query = query.ilike('autor', `%${autor}%`);
    if (materia) query = query.ilike('materia', `%${materia}%`);
    if (estado) query = query.eq('estado', estado);
    if (id_usuario) query = query.eq('id_usuario', id_usuario);
    if (disponible !== undefined) query = query.eq('disponible', disponible === 'true');

    const { data, error } = await query.order('fecha_publicacion', { ascending: false });
    if (error) throw error;
    if (!data.length) return res.status(404).json({ message: 'No se encontraron libros.' });

    res.json(data);
  } catch (error) {
    console.error('Error al obtener libros:', error.message);
    res.status(500).json({ error: error.message });
  }
};

export const obtenerLibroPorId = async (req, res) => {
  const { id } = req.params
  try {
    const { data, error } = await supabase.from('libro').select('*').eq('id_libro', id).single()
    if (error) throw error
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
};

export const actualizarLibro = async (req, res) => {
  const { id } = req.params;
  try {
    let updateData = { ...req.body };

    if (req.file?.path) {
      const fileName = `${Date.now()}_${path.basename(req.file.originalname)}`;
      const foto_url = await subirBookImage(req.file.path, fileName);
      updateData.foto_url = foto_url;
    }

    const { data, error } = await supabase.from('libro').update(updateData).eq('id_libro', id).select();
    if (error) throw error;
    res.json(data[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const borrarLibro = async (req, res) => {
  const { id } = req.params;
  try {
    const { data: libro } = await supabase.from('libro').select('foto_url').eq('id_libro', id).single();

    const { error } = await supabase.from('libro').delete().eq('id_libro', id);
    if (error) throw error;

    if (libro?.foto_url) {
      const fileName = path.basename(libro.foto_url);
      await eliminarBookImage(fileName);
    }

    res.json({ message: 'Libro eliminado correctamente' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};