// ============================================
// SERVICIO DE SOLICITUDES
// ============================================
// Este archivo maneja operaciones CRUD para solicitudes de mantenimiento
// PROPÓSITO: Gestionar peticiones de reparación/mantenimiento del servicio

import { supabase } from '../config/supabase';

// ============================================
// OBTENER TODAS LAS SOLICITUDES CON INFORMACIÓN RELACIONADA
// ============================================
// FUNCIÓN: Recupera solicitudes y las enriquece con datos relacionados
// RETORNA: Array de solicitudes con información completa
// PATRÓN: Similar al de facturas - enriquecimiento de datos
export const getSolicitudes = async () => {
  try {
    // ============================================
    // PASO 1: OBTENER TODAS LAS SOLICITUDES
    // ============================================
    const { data: solicitudes, error: solicitudesError } = await supabase
      .from('solicitudes')
      .select('*')
      .order('created_at', { ascending: false }); // Más recientes primero

    if (solicitudesError) throw solicitudesError;

    // ============================================
    // PASO 2: OBTENER DATOS RELACIONADOS
    // ============================================
    // Necesitamos: matrícula → predio → usuario
    const { data: matriculas } = await supabase.from('matriculas').select('*');
    const { data: predios } = await supabase.from('predios').select('*');
    const { data: usuarios } = await supabase.from('usuarios').select('*');

    // ============================================
    // PASO 3: CREAR MAPS PARA BÚSQUEDA O(1)
    // ============================================
    const matriculasMap = new Map(matriculas?.map(m => [m.cod_matricula, m]) || []);
    const prediosMap = new Map(predios?.map(p => [p.id, p]) || []);
    const usuariosMap = new Map(usuarios?.map(u => [u.cc, u]) || []);

    // ============================================
    // PASO 4: ENRIQUECER SOLICITUDES
    // ============================================
    const solicitudesEnriquecidas = solicitudes?.map(solicitud => {
      // Seguir la cadena de relaciones:
      // solicitud.cod_matricula → matricula → predio → usuario
      const matricula = matriculasMap.get(solicitud.cod_matricula);
      const predio = matricula ? prediosMap.get(matricula.id_predio) : null;
      const usuario = predio ? usuariosMap.get(predio.propietario_cc) : null;

      // AGREGAR CAMPOS CALCULADOS:
      // - direccion: Para mostrar dónde es la solicitud
      // - propietario_nombre: Quién hizo la solicitud
      // - propietario_cc: Para contacto
      // - Objetos completos para acceso a más datos
      return {
        ...solicitud,
        direccion: predio?.direccion || '',
        propietario_nombre: usuario ? `${usuario.nombre} ${usuario.apellido}` : '',
        propietario_cc: predio?.propietario_cc || '',
        matricula,
        predio,
        usuario
      };
    }) || [];

    return solicitudesEnriquecidas;
  } catch (error) {
    console.error('Error al obtener solicitudes:', error);
    throw error;
  }
};

// ============================================
// OBTENER SOLICITUD POR ID
// ============================================
// FUNCIÓN: Busca una solicitud específica
// PARÁMETRO: id - ID de la solicitud
// RETORNA: Objeto solicitud o null
// USO: Ver detalles completos de una solicitud
export const getSolicitudById = async (id) => {
  try {
    const { data, error } = await supabase
      .from('solicitudes')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error al obtener solicitud:', error);
    throw error;
  }
};

// ============================================
// OBTENER SOLICITUDES POR MATRÍCULA
// ============================================
// FUNCIÓN: Busca todas las solicitudes de una matrícula
// PARÁMETRO: codMatricula - Código de la matrícula
// RETORNA: Array de solicitudes
// USO: Ver historial de solicitudes de un predio
// CASO DE USO: Ver todas las reparaciones que ha tenido una propiedad
export const getSolicitudesByMatricula = async (codMatricula) => {
  try {
    const { data, error } = await supabase
      .from('solicitudes')
      .select('*')
      .eq('cod_matricula', codMatricula)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error al obtener solicitudes por matrícula:', error);
    throw error;
  }
};

// ============================================
// OBTENER SOLICITUDES PENDIENTES
// ============================================
// FUNCIÓN: Busca solicitudes que aún no han sido atendidas
// RETORNA: Array de solicitudes pendientes
// USO: Lista de trabajo para técnicos
// ORDENAMIENTO: Por prioridad (urgentes primero)
export const getSolicitudesPendientes = async () => {
  try {
    const { data, error } = await supabase
      .from('solicitudes')
      .select('*')
      .eq('estado', 'Pendiente')
      .order('prioridad', { ascending: true }); // Urgente=1, Alta=2, etc.

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error al obtener solicitudes pendientes:', error);
    throw error;
  }
};

// ============================================
// OBTENER SOLICITUDES POR PRIORIDAD
// ============================================
// FUNCIÓN: Filtra solicitudes por nivel de prioridad
// PARÁMETRO: prioridad - 'Urgente', 'Alta', 'Media', 'Baja'
// RETORNA: Array de solicitudes con esa prioridad
// USO: Filtrar solicitudes por urgencia
export const getSolicitudesByPrioridad = async (prioridad) => {
  try {
    const { data, error } = await supabase
      .from('solicitudes')
      .select('*')
      .eq('prioridad', prioridad)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error al obtener solicitudes por prioridad:', error);
    throw error;
  }
};

// ============================================
// CREAR NUEVA SOLICITUD
// ============================================
// FUNCIÓN: Registra una nueva solicitud de mantenimiento
// PARÁMETRO: solicitud - Objeto con datos de la solicitud
//   Ejemplo: {
//     cod_matricula: 'MAT-001',
//     estado: 'Pendiente',
//     prioridad: 'Alta',
//     observaciones: 'Fuga en tubería principal'
//   }
// RETORNA: La solicitud creada con su ID generado
// USO: Formulario de reporte de problemas
export const createSolicitud = async (solicitud) => {
  try {
    const { data, error } = await supabase
      .from('solicitudes')
      .insert([solicitud])
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error al crear solicitud:', error);
    throw error;
  }
};

// ============================================
// ACTUALIZAR SOLICITUD
// ============================================
// FUNCIÓN: Modifica los datos de una solicitud
// PARÁMETROS:
//   - id: ID de la solicitud
//   - solicitud: Campos a actualizar
// RETORNA: La solicitud actualizada
// USO: Cambiar estado a 'En Proceso' o 'Completado'
// CASO DE USO: Técnico actualiza el progreso de la reparación
export const updateSolicitud = async (id, solicitud) => {
  try {
    const { data, error } = await supabase
      .from('solicitudes')
      .update(solicitud)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error al actualizar solicitud:', error);
    throw error;
  }
};

// ============================================
// ELIMINAR SOLICITUD
// ============================================
// FUNCIÓN: Elimina una solicitud del sistema
// PARÁMETRO: id - ID de la solicitud
// RETORNA: true si se eliminó correctamente
// USO: Eliminar solicitudes duplicadas o erróneas
// NOTA: Generalmente no se eliminan, se marcan como completadas
export const deleteSolicitud = async (id) => {
  try {
    const { error } = await supabase
      .from('solicitudes')
      .delete()
      .eq('id', id);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error al eliminar solicitud:', error);
    throw error;
  }
};
