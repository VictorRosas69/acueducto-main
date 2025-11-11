// ============================================
// SERVICIO DE FACTURAS
// ============================================
// Este archivo maneja operaciones CRUD para facturas
// INCLUYE: Lógica compleja de cálculo de mora y valores acumulados
// PROPÓSITO: Gestionar cobros mensuales del servicio de acueducto

import { supabase } from '../config/supabase';

// ============================================
// OBTENER TODAS LAS FACTURAS CON INFORMACIÓN RELACIONADA
// ============================================
// FUNCIÓN: Recupera facturas y las enriquece con:
//   - Datos de la matrícula
//   - Datos del predio
//   - Datos del propietario
//   - Cálculos de mora y valores totales
// RETORNA: Array de facturas enriquecidas
// COMPLEJIDAD: Alta - Combina 4 tablas y hace cálculos
export const getFacturas = async () => {
  try {
    // ============================================
    // PASO 1: OBTENER TODAS LAS FACTURAS
    // ============================================
    const { data: facturas, error: facturasError } = await supabase
      .from('facturas')
      .select('*')
      .order('fecha_creacion', { ascending: false }); // Más recientes primero

    if (facturasError) throw facturasError;

    // ============================================
    // PASO 2: OBTENER DATOS RELACIONADOS
    // ============================================
    // Hacer 3 consultas en paralelo para obtener todos los datos necesarios
    // VENTAJA: Más rápido que hacer consultas secuenciales
    const { data: matriculas } = await supabase.from('matriculas').select('*');
    const { data: predios } = await supabase.from('predios').select('*');
    const { data: usuarios } = await supabase.from('usuarios').select('*');

    // ============================================
    // PASO 3: CREAR MAPS PARA BÚSQUEDA RÁPIDA
    // ============================================
    // Map permite búsqueda O(1) vs O(n) con array.find()
    // ESTRUCTURA DE CADA MAP:
    // - matriculasMap: { 'MAT-001' => {...}, 'MAT-002' => {...} }
    // - prediosMap: { 1 => {...}, 2 => {...} }
    // - usuariosMap: { '123456' => {...}, '789012' => {...} }
    const matriculasMap = new Map(matriculas?.map(m => [m.cod_matricula, m]) || []);
    const prediosMap = new Map(predios?.map(p => [p.id, p]) || []);
    const usuariosMap = new Map(usuarios?.map(u => [u.cc, u]) || []);

    // ============================================
    // PASO 4: ENRIQUECER FACTURAS CON CÁLCULOS
    // ============================================
    const facturasEnriquecidas = facturas?.map(factura => {
      // ============================================
      // 4.1: OBTENER DATOS RELACIONADOS
      // ============================================
      // Seguir la cadena de relaciones:
      // factura.cod_matricula → matricula.id_predio → predio.propietario_cc → usuario
      const matricula = matriculasMap.get(factura.cod_matricula);
      const predio = matricula ? prediosMap.get(matricula.id_predio) : null;
      const usuario = predio ? usuariosMap.get(predio.propietario_cc) : null;

      // ============================================
      // 4.2: CALCULAR DÍAS VENCIDOS
      // ============================================
      // FÓRMULA: (fechaActual - fechaVencimiento) / milisegundos_por_día
      const fechaVencimiento = new Date(factura.fecha_vencimiento);
      const fechaActual = new Date();
      
      // CÁLCULO DE DIFERENCIA EN DÍAS:
      // 1. Restar fechas da diferencia en milisegundos
      // 2. Dividir entre (1000 * 60 * 60 * 24) convierte a días
      //    - 1000 ms = 1 segundo
      //    - 60 segundos = 1 minuto
      //    - 60 minutos = 1 hora
      //    - 24 horas = 1 día
      // 3. Math.floor() redondea hacia abajo (días completos)
      // 4. Math.max(0, ...) evita días negativos si no está vencida
      const diasVencido = Math.max(0, Math.floor((fechaActual - fechaVencimiento) / (1000 * 60 * 60 * 24)));
      
      // ============================================
      // 4.3: CALCULAR MESES ATRASADOS
      // ============================================
      // FÓRMULA: días / 30 (aproximación de mes)
      // Math.floor() para contar solo meses completos
      // EJEMPLO: 74 días = 2 meses atrasados
      const mesesAtrasados = Math.floor(diasVencido / 30);

      // ============================================
      // 4.4: CALCULAR VALORES MONETARIOS
      // ============================================
      // parseFloat() convierte string a número
      // || 0 maneja valores null/undefined
      const valorMensual = parseFloat(factura.valor) || 0;
      
      // VALOR DE MESES ATRASADOS:
      // Si debe 2 meses, paga 2 × valor mensual
      const valorMesesAtrasados = mesesAtrasados * valorMensual;
      
      // VALOR TOTAL A PAGAR:
      // Mes actual + meses atrasados
      // EJEMPLO: $50,000 + (2 × $50,000) = $150,000
      const valorTotal = valorMensual + valorMesesAtrasados;

      // ============================================
      // 4.5: RETORNAR FACTURA ENRIQUECIDA
      // ============================================
      return {
        ...factura,                  // Copiar todos los campos originales
        // CAMPOS DE IDENTIFICACIÓN:
        cedula: usuario?.cc || predio?.propietario_cc || '',
        propietario: usuario ? `${usuario.nombre} ${usuario.apellido}` : '',
        direccion: predio?.direccion || '',
        telefono: usuario?.telefono || '',
        correo: usuario?.correo || '',
        // CAMPOS CALCULADOS:
        dias_vencido: diasVencido,
        meses_atrasados: mesesAtrasados,
        valor_mensual: valorMensual,
        valor_meses_atrasados: valorMesesAtrasados,
        valor_total: valorTotal,
        // OBJETOS RELACIONADOS (para acceso a más datos si se necesita):
        matricula,
        predio,
        usuario
      };
    }) || [];

    return facturasEnriquecidas;
  } catch (error) {
    console.error('Error al obtener facturas:', error);
    throw error;
  }
};

// ============================================
// OBTENER FACTURA POR ID
// ============================================
// FUNCIÓN: Busca una factura específica
// PARÁMETRO: id - ID de la factura
// RETORNA: Objeto factura o null
// USO: Ver detalles de una factura específica
export const getFacturaById = async (id) => {
  try {
    const { data, error } = await supabase
      .from('facturas')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error al obtener factura:', error);
    throw error;
  }
};

// ============================================
// OBTENER FACTURAS POR MATRÍCULA
// ============================================
// FUNCIÓN: Busca todas las facturas de una matrícula específica
// PARÁMETRO: codMatricula - Código de la matrícula
// RETORNA: Array de facturas
// USO: Ver historial de facturas de un predio
// CASO DE USO: Ver todas las facturas (pagadas y pendientes) de una propiedad
export const getFacturasByMatricula = async (codMatricula) => {
  try {
    const { data, error } = await supabase
      .from('facturas')
      .select('*')
      .eq('cod_matricula', codMatricula)
      .order('fecha_creacion', { ascending: false });

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error al obtener facturas por matrícula:', error);
    throw error;
  }
};

// ============================================
// OBTENER FACTURAS VENCIDAS
// ============================================
// FUNCIÓN: Busca todas las facturas con estado 'Vencida'
// RETORNA: Array de facturas vencidas
// USO: Reporte de facturas en mora
// ORDENAMIENTO: Por fecha de vencimiento (más antiguas primero)
export const getFacturasVencidas = async () => {
  try {
    const { data, error } = await supabase
      .from('facturas')
      .select('*')
      .eq('estado', 'Vencida')       // WHERE estado = 'Vencida'
      .order('fecha_vencimiento', { ascending: true }); // Más urgentes primero

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error al obtener facturas vencidas:', error);
    throw error;
  }
};

// ============================================
// OBTENER FACTURAS PENDIENTES
// ============================================
// FUNCIÓN: Busca todas las facturas con estado 'Pendiente'
// RETORNA: Array de facturas pendientes
// USO: Reporte de facturas por cobrar (aún no vencidas)
// DIFERENCIA CON VENCIDAS: Pendientes están dentro del plazo de pago
export const getFacturasPendientes = async () => {
  try {
    const { data, error } = await supabase
      .from('facturas')
      .select('*')
      .eq('estado', 'Pendiente')
      .order('fecha_vencimiento', { ascending: true });

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error al obtener facturas pendientes:', error);
    throw error;
  }
};

// ============================================
// CREAR NUEVA FACTURA
// ============================================
// FUNCIÓN: Registra una nueva factura en el sistema
// PARÁMETRO: factura - Objeto con datos de la factura
//   Ejemplo: {
//     cod_matricula: 'MAT-001',
//     valor: 50000,
//     fecha_creacion: '2025-01-01',
//     fecha_vencimiento: '2025-01-15',
//     estado: 'Pendiente'
//   }
// RETORNA: La factura creada con su ID generado
// USO: Generar facturas mensuales automáticamente
export const createFactura = async (factura) => {
  try {
    const { data, error } = await supabase
      .from('facturas')
      .insert([factura])
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error al crear factura:', error);
    throw error;
  }
};

// ============================================
// ACTUALIZAR FACTURA
// ============================================
// FUNCIÓN: Modifica los datos de una factura
// PARÁMETROS:
//   - id: ID de la factura
//   - factura: Campos a actualizar
// RETORNA: La factura actualizada
// USO: Cambiar estado a 'Pagada', actualizar valores, etc.
export const updateFactura = async (id, factura) => {
  try {
    const { data, error } = await supabase
      .from('facturas')
      .update(factura)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error al actualizar factura:', error);
    throw error;
  }
};

// ============================================
// ELIMINAR FACTURA
// ============================================
// FUNCIÓN: Elimina una factura del sistema
// PARÁMETRO: id - ID de la factura
// RETORNA: true si se eliminó correctamente
// USO: Eliminar facturas erróneas o duplicadas
// NOTA: Generalmente no se eliminan facturas, se marcan como canceladas
export const deleteFactura = async (id) => {
  try {
    const { error } = await supabase
      .from('facturas')
      .delete()
      .eq('id', id);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error al eliminar factura:', error);
    throw error;
  }
};
