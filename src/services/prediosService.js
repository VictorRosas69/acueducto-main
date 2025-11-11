// ============================================
// SERVICIO DE PREDIOS
// ============================================
// Este archivo maneja operaciones CRUD para la tabla 'predios'
// PROPÓSITO: Gestionar propiedades (casas, locales) del sistema de acueducto

import { supabase } from '../config/supabase';

// ============================================
// OBTENER TODOS LOS PREDIOS CON INFORMACIÓN DEL PROPIETARIO
// ============================================
// FUNCIÓN: Recupera predios y los enriquece con datos del propietario
// RETORNA: Array de predios con información completa del propietario
// PATRÓN: Enriquecimiento de datos (manual join)
// 
// ¿POR QUÉ ENRIQUECER?
// - Supabase no hace joins complejos automáticamente
// - Necesitamos mostrar nombre del propietario en la tabla
// - Evitamos múltiples consultas por cada predio
export const getPredios = async () => {
  try {
    // ============================================
    // PASO 1: OBTENER TODOS LOS PREDIOS
    // ============================================
    // Renombrar 'data' a 'predios' para claridad
    // Renombrar 'error' a 'prediosError' para distinguir errores
    const { data: predios, error: prediosError } = await supabase
      .from('predios')
      .select('*')
      .order('fecha_registro', { ascending: false }); // Más recientes primero

    if (prediosError) throw prediosError;

    // ============================================
    // PASO 2: OBTENER TODOS LOS USUARIOS
    // ============================================
    // Hacer una sola consulta para todos los usuarios
    // VENTAJA: Más eficiente que consultar usuario por usuario
    const { data: usuarios } = await supabase.from('usuarios').select('*');
    
    // ============================================
    // PASO 3: CREAR MAP DE USUARIOS
    // ============================================
    // Map permite búsqueda O(1) en lugar de O(n) con array.find()
    // ESTRUCTURA: Map { cc => usuario }
    // EJEMPLO: Map { '123456' => {nombre: 'Juan', ...}, '789012' => {...} }
    const usuariosMap = new Map(usuarios?.map(u => [u.cc, u]) || []);
    
    // EXPLICACIÓN DEL MAP:
    // usuarios?.map(u => [u.cc, u]) crea array de pares [clave, valor]
    // new Map(...) convierte ese array en un Map
    // || [] maneja el caso de usuarios null/undefined

    // ============================================
    // PASO 4: ENRIQUECER PREDIOS
    // ============================================
    // Combinar datos de predios con datos de usuarios
    const prediosEnriquecidos = predios?.map(predio => {
      // Buscar usuario por cédula del propietario
      // COMPLEJIDAD: O(1) gracias al Map
      const usuario = usuariosMap.get(predio.propietario_cc);
      
      // SPREAD OPERATOR (...predio): Copiar todas las propiedades del predio
      // AGREGAR CAMPOS NUEVOS:
      // - propietario_nombre: Nombre completo calculado
      // - propietario: Objeto usuario completo (para acceso a más datos)
      return {
        ...predio,
        propietario_nombre: usuario ? `${usuario.nombre} ${usuario.apellido}` : '',
        propietario: usuario
      };
    }) || [];

    return prediosEnriquecidos;
  } catch (error) {
    console.error('Error al obtener predios:', error);
    throw error;
  }
};

// ============================================
// OBTENER PREDIO POR ID
// ============================================
// FUNCIÓN: Busca un predio específico por su ID
// PARÁMETRO: id - Identificador único del predio
// RETORNA: Objeto predio o null
// USO: Ver detalles de un predio específico
export const getPredioById = async (id) => {
  try {
    const { data, error } = await supabase
      .from('predios')
      .select('*')
      .eq('id', id)                  // WHERE id = ?
      .single();                     // Retornar objeto, no array

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error al obtener predio:', error);
    throw error;
  }
};

// ============================================
// OBTENER PREDIOS POR PROPIETARIO
// ============================================
// FUNCIÓN: Busca todos los predios de un propietario específico
// PARÁMETRO: propietarioCc - Cédula del propietario
// RETORNA: Array de predios del propietario
// USO: Ver todas las propiedades de una persona
// CASO DE USO: Un usuario puede tener múltiples predios (casa, finca, local)
export const getPrediosByPropietario = async (propietarioCc) => {
  try {
    const { data, error } = await supabase
      .from('predios')
      .select('*')
      .eq('propietario_cc', propietarioCc); // WHERE propietario_cc = ?

    if (error) throw error;
    return data || [];               // Retornar array vacío si no hay predios
  } catch (error) {
    console.error('Error al obtener predios por propietario:', error);
    throw error;
  }
};

// ============================================
// CREAR NUEVO PREDIO
// ============================================
// FUNCIÓN: Registra un nuevo predio en el sistema
// PARÁMETRO: predio - Objeto con datos del predio
//   Ejemplo: {
//     direccion: 'Calle 10 #20-30',
//     propietario_cc: '123456',
//     tipo: 'Residencial',
//     telefono: '3001234567',
//     correo: 'email@example.com'
//   }
// RETORNA: El predio creado con su ID generado
// USO: Formulario de registro de nuevos predios
export const createPredio = async (predio) => {
  try {
    const { data, error } = await supabase
      .from('predios')
      .insert([predio])              // INSERT INTO predios VALUES (...)
      .select()                      // Retornar el registro insertado
      .single();                     // Como solo insertamos 1, retornar objeto

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error al crear predio:', error);
    throw error;
  }
};

// ============================================
// ACTUALIZAR PREDIO
// ============================================
// FUNCIÓN: Modifica los datos de un predio existente
// PARÁMETROS:
//   - id: ID del predio a actualizar
//   - predio: Objeto con los campos a actualizar
// RETORNA: El predio actualizado
// USO: Formulario de edición de predios
// CASOS DE USO: Cambio de propietario, actualizar teléfono, etc.
export const updatePredio = async (id, predio) => {
  try {
    const { data, error } = await supabase
      .from('predios')
      .update(predio)                // UPDATE predios SET ... WHERE id = ?
      .eq('id', id)
      .select()                      // Retornar el registro actualizado
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error al actualizar predio:', error);
    throw error;
  }
};

// ============================================
// ELIMINAR PREDIO
// ============================================
// FUNCIÓN: Elimina un predio del sistema
// PARÁMETRO: id - ID del predio a eliminar
// RETORNA: true si se eliminó correctamente
// USO: Botón de eliminar en tabla de predios
// ADVERTENCIA: Puede fallar si el predio tiene matrículas asociadas
//              (restricción de clave foránea en la BD)
export const deletePredio = async (id) => {
  try {
    const { error } = await supabase
      .from('predios')
      .delete()                      // DELETE FROM predios WHERE id = ?
      .eq('id', id);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error al eliminar predio:', error);
    throw error;
  }
};
