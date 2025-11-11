// ============================================
// SERVICIO DE MATRÍCULAS
// ============================================
// Este archivo maneja operaciones CRUD para matrículas
// PROPÓSITO: Gestionar registros oficiales del servicio de agua por predio
// CONCEPTO: Una matrícula es el contrato/registro del servicio de acueducto

import { supabase } from '../config/supabase';

// ============================================
// OBTENER TODAS LAS MATRÍCULAS CON INFORMACIÓN RELACIONADA
// ============================================
// FUNCIÓN: Recupera matrículas y las enriquece con datos del predio y propietario
// RETORNA: Array de matrículas enriquecidas
// PATRÓN: Enriquecimiento de datos (manual join)
export const getMatriculas = async () => {
  try {
    // ============================================
    // PASO 1: OBTENER TODAS LAS MATRÍCULAS
    // ============================================
    const { data: matriculas, error: matriculasError } = await supabase
      .from('matriculas')
      .select('*')
      .order('fecha', { ascending: false }); // Más recientes primero

    if (matriculasError) throw matriculasError;

    // ============================================
    // PASO 2: OBTENER DATOS RELACIONADOS
    // ============================================
    // Necesitamos: predio (para dirección) y usuario (para propietario)
    const { data: predios } = await supabase.from('predios').select('*');
    const { data: usuarios } = await supabase.from('usuarios').select('*');

    // ============================================
    // PASO 3: CREAR MAPS PARA BÚSQUEDA RÁPIDA
    // ============================================
    // prediosMap: Buscar predio por ID
    // usuariosMap: Buscar usuario por cédula
    const prediosMap = new Map(predios?.map(p => [p.id, p]) || []);
    const usuariosMap = new Map(usuarios?.map(u => [u.cc, u]) || []);

    // ============================================
    // PASO 4: ENRIQUECER MATRÍCULAS
    // ============================================
    const matriculasEnriquecidas = matriculas?.map(matricula => {
      // Seguir la cadena de relaciones:
      // matricula.id_predio → predio → predio.propietario_cc → usuario
      const predio = prediosMap.get(matricula.id_predio);
      const usuario = predio ? usuariosMap.get(predio.propietario_cc) : null;

      // AGREGAR CAMPOS CALCULADOS:
      // Estos campos facilitan mostrar información en la tabla
      // sin necesidad de acceder a objetos anidados
      return {
        ...matricula,
        direccion: predio?.direccion || '',
        propietario_cc: predio?.propietario_cc || '',
        propietario_nombre: usuario ? `${usuario.nombre} ${usuario.apellido}` : '',
        tipo_predio: predio?.tipo || '',
        // Objetos completos para acceso a más datos si se necesita
        predio,
        usuario
      };
    }) || [];

    return matriculasEnriquecidas;
  } catch (error) {
    console.error('Error al obtener matrículas:', error);
    throw error;
  }
};

// ============================================
// OBTENER MATRÍCULA POR ID
// ============================================
// FUNCIÓN: Busca una matrícula específica por su ID
// PARÁMETRO: id - ID de la matrícula
// RETORNA: Objeto matrícula o null
// USO: Ver detalles de una matrícula específica
export const getMatriculaById = async (id) => {
  try {
    const { data, error } = await supabase
      .from('matriculas')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error al obtener matrícula:', error);
    throw error;
  }
};

// ============================================
// OBTENER MATRÍCULA POR CÓDIGO
// ============================================
// FUNCIÓN: Busca una matrícula por su código único
// PARÁMETRO: codMatricula - Código de la matrícula (ej: 'MAT-001')
// RETORNA: Objeto matrícula o null
// USO: Buscar matrícula para generar factura o solicitud
// IMPORTANTE: El código de matrícula es único y se usa como referencia
export const getMatriculaByCodigo = async (codMatricula) => {
  try {
    const { data, error } = await supabase
      .from('matriculas')
      .select('*')
      .eq('cod_matricula', codMatricula)
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error al obtener matrícula por código:', error);
    throw error;
  }
};

// ============================================
// CREAR NUEVA MATRÍCULA
// ============================================
// FUNCIÓN: Registra una nueva matrícula en el sistema
// PARÁMETRO: matricula - Objeto con datos de la matrícula
//   Ejemplo: {
//     cod_matricula: 'MAT-001',
//     id_predio: 1,
//     estado: 'Activa',
//     fecha: '2025-01-01'
//   }
// RETORNA: La matrícula creada con su ID generado
// USO: Formulario de registro de nuevo servicio
// CASO DE USO: Cuando un predio nuevo solicita el servicio de agua
export const createMatricula = async (matricula) => {
  try {
    const { data, error } = await supabase
      .from('matriculas')
      .insert([matricula])
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error al crear matrícula:', error);
    throw error;
  }
};

// ============================================
// ACTUALIZAR MATRÍCULA
// ============================================
// FUNCIÓN: Modifica los datos de una matrícula
// PARÁMETROS:
//   - id: ID de la matrícula
//   - matricula: Campos a actualizar
// RETORNA: La matrícula actualizada
// USO: Cambiar estado (Activa → Suspendida → Cancelada)
// CASOS DE USO:
//   - Suspender por mora
//   - Cancelar por cierre del predio
//   - Reactivar después de pago
export const updateMatricula = async (id, matricula) => {
  try {
    const { data, error } = await supabase
      .from('matriculas')
      .update(matricula)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error al actualizar matrícula:', error);
    throw error;
  }
};

// ============================================
// ELIMINAR MATRÍCULA
// ============================================
// FUNCIÓN: Elimina una matrícula del sistema
// PARÁMETRO: id - ID de la matrícula
// RETORNA: true si se eliminó correctamente
// USO: Eliminar matrículas erróneas
// ADVERTENCIA: Puede fallar si hay facturas o solicitudes asociadas
// RECOMENDACIÓN: Mejor cambiar estado a 'Cancelada' en lugar de eliminar
export const deleteMatricula = async (id) => {
  try {
    const { error } = await supabase
      .from('matriculas')
      .delete()
      .eq('id', id);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error al eliminar matrícula:', error);
    throw error;
  }
};
