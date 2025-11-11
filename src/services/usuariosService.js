// ============================================
// SERVICIO DE USUARIOS
// ============================================
// Este archivo maneja todas las operaciones CRUD (Create, Read, Update, Delete)
// relacionadas con la tabla 'usuarios' en Supabase
// PROPÓSITO: Centralizar la lógica de acceso a datos de usuarios

import { supabase } from '../config/supabase';

// ============================================
// OBTENER TODOS LOS USUARIOS
// ============================================
// FUNCIÓN: Recupera la lista completa de usuarios registrados
// RETORNA: Array de objetos usuario
// USO: Para mostrar tabla de usuarios en HomePage
export const getUsuarios = async () => {
  try {
    // DESESTRUCTURACIÓN: Supabase retorna { data, error }
    // data: contiene los registros si la consulta es exitosa
    // error: contiene información del error si algo falla
    const { data, error } = await supabase
      .from('usuarios')              // Seleccionar tabla 'usuarios'
      .select('*')                   // Seleccionar todas las columnas (*)
      .order('fecha', { ascending: false }); // Ordenar por fecha, más recientes primero

    // VALIDACIÓN: Si hay error, lanzarlo para que sea capturado por catch
    if (error) throw error;
    
    // RETORNO SEGURO: Si data es null/undefined, retornar array vacío
    // RAZÓN: Evitar errores al hacer .map() en componentes
    return data || [];
  } catch (error) {
    // LOGGING: Registrar error en consola para debugging
    console.error('Error al obtener usuarios:', error);
    // RE-LANZAR: Permitir que el componente maneje el error
    throw error;
  }
};

// ============================================
// OBTENER USUARIO POR ID
// ============================================
// FUNCIÓN: Busca un usuario específico por su ID único
// PARÁMETRO: id - Identificador único del usuario
// RETORNA: Objeto usuario o null si no existe
// USO: Para ver detalles o editar un usuario específico
export const getUsuarioById = async (id) => {
  try {
    const { data, error } = await supabase
      .from('usuarios')
      .select('*')
      .eq('id', id)                  // WHERE id = ?
      .single();                     // Retornar solo UN registro (no array)

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error al obtener usuario:', error);
    throw error;
  }
};

// ============================================
// OBTENER USUARIO POR CÉDULA
// ============================================
// FUNCIÓN: Busca un usuario por su número de cédula
// PARÁMETRO: cc - Número de cédula del usuario
// RETORNA: Objeto usuario o null
// USO: Para validar si un usuario ya existe antes de crear uno nuevo
// IMPORTANTE: La cédula es única por usuario (constraint en BD)
export const getUsuarioByCc = async (cc) => {
  try {
    const { data, error } = await supabase
      .from('usuarios')
      .select('*')
      .eq('cc', cc)                  // WHERE cc = ?
      .single();                     // Esperar solo un resultado

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error al obtener usuario por cédula:', error);
    throw error;
  }
};

// ============================================
// CREAR NUEVO USUARIO
// ============================================
// FUNCIÓN: Inserta un nuevo usuario en la base de datos
// PARÁMETRO: usuario - Objeto con datos del usuario
//   Ejemplo: { nombre: 'Juan', apellido: 'Pérez', cc: '123456', ... }
// RETORNA: El usuario creado con su ID generado
// USO: Formulario de registro de nuevos usuarios
export const createUsuario = async (usuario) => {
  try {
    const { data, error } = await supabase
      .from('usuarios')
      .insert([usuario])             // INSERT INTO usuarios VALUES (...)
                                     // [usuario] porque insert espera un array
      .select()                      // Retornar el registro insertado
      .single();                     // Como solo insertamos 1, retornar objeto (no array)

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error al crear usuario:', error);
    throw error;
  }
};

// ============================================
// ACTUALIZAR USUARIO
// ============================================
// FUNCIÓN: Modifica los datos de un usuario existente
// PARÁMETROS:
//   - id: ID del usuario a actualizar
//   - usuario: Objeto con los campos a actualizar
// RETORNA: El usuario actualizado
// USO: Formulario de edición de usuarios
// NOTA: Solo actualiza los campos incluidos en el objeto 'usuario'
export const updateUsuario = async (id, usuario) => {
  try {
    const { data, error } = await supabase
      .from('usuarios')
      .update(usuario)               // UPDATE usuarios SET ... WHERE id = ?
      .eq('id', id)                  // Condición WHERE
      .select()                      // Retornar el registro actualizado
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error al actualizar usuario:', error);
    throw error;
  }
};

// ============================================
// ELIMINAR USUARIO
// ============================================
// FUNCIÓN: Elimina un usuario de la base de datos
// PARÁMETRO: id - ID del usuario a eliminar
// RETORNA: true si se eliminó correctamente
// USO: Botón de eliminar en tabla de usuarios
// ADVERTENCIA: Esto puede fallar si el usuario tiene predios asociados
//              (por restricciones de clave foránea)
export const deleteUsuario = async (id) => {
  try {
    const { error } = await supabase
      .from('usuarios')
      .delete()                      // DELETE FROM usuarios WHERE id = ?
      .eq('id', id);

    if (error) throw error;
    return true;                     // Retornar true para indicar éxito
  } catch (error) {
    console.error('Error al eliminar usuario:', error);
    throw error;
  }
};
