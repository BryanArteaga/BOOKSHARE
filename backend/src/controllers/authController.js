import supabase from '../config/db.js';

export const register = async (req, res) => {
  const { email, password, nombre, apellido, universidad, carrera } = req.body;

  try {
    // 1) Crear usuario en Auth
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { nombre, apellido, universidad, carrera }
      }
    });

    if (authError) {
      console.error('Auth signUp error:', authError);
      return res.status(400).json({ error: authError.message || authError });
    }

    const user = authData?.user;
    console.log('Auth user created:', user?.id);

    if (!user || !user.id) {
      console.error('No se obtuvo user.id tras signUp:', authData);
      return res.status(500).json({ error: 'No se obtuvo user.id tras signUp' });
    }
    
    // 2) Insertar perfil en tabla `usuario`
    const { data: inserted, error: insertError } = await supabase
      .from('usuario')
      .insert([{
        id_usuario: user.id,
        nombre,
        apellido,
        universidad,
        carrera,
        fecha_registro: new Date()
      }])
      .select(); // trae la fila insertada (array)

    if (insertError) {
      console.error('Error insertando en tabla usuario:', insertError);
      return res.status(500).json({ error: insertError.message || insertError });
    }

    console.log('Usuario insertado en tabla usuario:', inserted);

    // 3) Responder
    return res.status(201).json({
      message: 'Usuario registrado exitosamente',
      user,
      profile: inserted?.[0] ?? null
    });
  } catch (err) {
    console.error('Register controller exception:', err);
    return res.status(500).json({ error: err.message || err });
  }
};

export const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw error;
    res.status(200).json({ message: 'Inicio de sesión exitoso', user: data.user });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};
