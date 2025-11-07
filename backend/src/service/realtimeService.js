import supabase from '../config/db.js';

export const iniciarRealtimeMensajes = () => {
  console.log('Iniciando escucha Realtime en mensajes...');

  const canal = supabase.channel('mensaje_realtime');

  canal
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'mensaje',
      },
      (payload) => {
        const nuevoMensaje = payload.new;
        console.log('Nuevo mensaje detectado (Realtime):', nuevoMensaje);
      }
    )
    .subscribe((status) => {
      console.log(`Canal Realtime estado: ${status}`);
    });

  return canal;
};
