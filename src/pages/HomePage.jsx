// ============================================
// IMPORTS DE REACT
// ============================================
// useState: Hook para crear variables de estado que React observa
//   - Cuando cambian, React re-renderiza el componente automáticamente
//   - Sintaxis: const [valor, setValor] = useState(valorInicial)
// useEffect: Hook para efectos secundarios (side effects)
//   - Se ejecuta DESPUÉS del render
//   - Usado para: llamadas a API, suscripciones, timers
//   - Sintaxis: useEffect(() => { código }, [dependencias])
// useMemo: Hook para memorización (cachear resultados)
//   - Memoriza el resultado de un cálculo costoso
//   - Solo recalcula cuando sus dependencias cambian
//   - Sintaxis: const valor = useMemo(() => { cálculo }, [dependencias])
import { useState, useEffect, useMemo } from 'react';

// ============================================
// IMPORTS DE SERVICIOS
// ============================================
// Importar funciones que obtienen datos de Supabase
// Cada función es asíncrona y retorna un array de objetos
import { getUsuarios } from '../services/usuariosService';
import { getPredios } from '../services/prediosService';
import { getMatriculas } from '../services/matriculasService';
import { getFacturas } from '../services/facturasService';
import { getSolicitudes } from '../services/solicitudesService';

// ============================================
// COMPONENTE PRINCIPAL: HomePage
// ============================================
// Este es el componente principal que muestra una tabla dinámica
// que puede mostrar 5 tipos de datos diferentes (usuarios, predios, etc.)
// PATRÓN: Un solo componente para múltiples módulos usando configuración
export default function HomePage() {
  // ============================================
  // ESTADO DEL COMPONENTE
  // ============================================
  // El estado son variables que React observa. Cuando cambian, React re-renderiza.
  
  // ESTADO 1: data - Almacena los registros actuales
  // Tipo: Array de objetos
  // Ejemplo: [{ id: 1, nombre: 'Juan' }, { id: 2, nombre: 'María' }]
  // USO: Contiene los datos que se muestran en la tabla
  const [data, setData] = useState([]);
  
  // ESTADO 2: loading - Indica si se están cargando datos
  // Tipo: Boolean (true/false)
  // true: Muestra spinner de carga
  // false: Muestra tabla con datos
  // VALOR INICIAL: true (porque al montar el componente, inmediatamente carga datos)
  const [loading, setLoading] = useState(true);
  
  // ESTADO 3: searchTerm - Texto que el usuario escribe en el buscador
  // Tipo: String
  // Ejemplo: '', 'juan', '123456'
  // USO: Filtrar registros que coincidan con el término
  const [searchTerm, setSearchTerm] = useState('');
  
  // ESTADO 4: filterType - Filtro seleccionado por el usuario
  // Tipo: String
  // Valores posibles: 'todos', 'activas', 'suspendidas', 'pendientes', 'vencidas', etc.
  // USO: Filtrar registros por estado específico
  const [filterType, setFilterType] = useState('todos');
  
  // ESTADO 5: dataType - Módulo activo (qué tipo de datos mostrar)
  // Tipo: String
  // Valores posibles: 'usuarios', 'predios', 'matriculas', 'facturas', 'solicitudes'
  // VALOR INICIAL: 'facturas' (módulo más importante del sistema)
  // USO: Determina qué servicio llamar y qué columnas mostrar
  const [dataType, setDataType] = useState('facturas');
  
  // ESTADO 6: sortConfig - Configuración del ordenamiento actual
  // Tipo: Object con { key: string|null, direction: 'asc'|'desc' }
  // key: Nombre de la columna por la que se ordena (null = sin ordenar)
  // direction: 'asc' (ascendente A→Z) o 'desc' (descendente Z→A)
  // USO: Ordenar la tabla al hacer clic en encabezados
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  
  // ESTADO 7: currentPage - Número de la página actual en la paginación
  // Tipo: Number (1, 2, 3, ...)
  // VALOR INICIAL: 1 (primera página)
  // USO: Controlar qué registros mostrar en la tabla
  const [currentPage, setCurrentPage] = useState(1);
  
  // ESTADO 8: itemsPerPage - Cantidad de registros a mostrar por página
  // Tipo: Number
  // Valores posibles: 10, 25, 50, 100
  // VALOR INICIAL: 10
  // USO: Calcular el slice de datos para la página actual
  const [itemsPerPage, setItemsPerPage] = useState(10);
  
  // ESTADO 9: apiError - Mensaje de error si falla la carga de datos
  // Tipo: String | null
  // null: Sin error
  // String: Mensaje de error para mostrar al usuario
  // USO: Mostrar mensaje de error si falla la carga de datos
  const [apiError, setApiError] = useState(null);

  // ============================================
  // CONFIGURACIÓN DINÁMICA: dataConfig
  // ============================================
  // Este objeto centraliza TODA la configuración de cada módulo
  // VENTAJA: Un solo componente puede manejar 5 módulos diferentes
  // PATRÓN: Configuración sobre código (Configuration over Code)
  // 
  // ESTRUCTURA:
  // {
  //   nombreModulo: {
  //     service: función que obtiene los datos,
  //     title: título del módulo,
  //     icon: emoji representativo,
  //     color: color del tema,
  //     searchPlaceholder: texto de ayuda en búsqueda,
  //     columns: array de objetos que define las columnas,
  //     searchFields: array de campos en los que buscar
  //   }
  // }
  const dataConfig = {
    // ============================================
    // CONFIGURACIÓN DEL MÓDULO: USUARIOS
    // ============================================
    usuarios: {
      // service: Función que se llamará para obtener datos
      // Se ejecutará como: await config.service()
      service: getUsuarios,
      
      // title: Título que se muestra en el encabezado de la tabla
      title: 'Usuarios Registrados',
      
      // icon: Emoji que representa visualmente el módulo
      icon: '👥',
      
      // color: Color del tema (usado en gradientes y badges)
      color: 'blue',
      
      // searchPlaceholder: Texto de ayuda en el input de búsqueda
      searchPlaceholder: 'Buscar por nombre, cédula, teléfono o correo...',
      
      // columns: Array de objetos que define las columnas de la tabla
      // Cada objeto tiene:
      //   - key: Nombre del campo en el objeto de datos
      //   - label: Texto del encabezado de la columna
      //   - type: (opcional) Tipo especial de renderizado
      //   - sortable: Si se puede ordenar por esta columna
      columns: [
        { 
          key: 'cc',                    // Campo: item.cc
          label: 'Cédula',              // Encabezado: "Cédula"
          sortable: true                // Se puede ordenar
        },
        { 
          key: 'nombre_completo',       // Campo calculado (no existe en BD)
          label: 'Nombre Completo', 
          type: 'computed',             // Tipo especial: se calcula en tiempo real
          sortable: true                // nombre + apellido
        },
        { 
          key: 'telefono', 
          label: 'Teléfono', 
          sortable: false               // No ordenable (no tiene sentido ordenar teléfonos)
        },
        { 
          key: 'correo', 
          label: 'Correo', 
          sortable: true 
        },
        { 
          key: 'fecha', 
          label: 'Fecha Registro', 
          type: 'date',                 // Tipo especial: se formatea como fecha
          sortable: true                // '2025-01-15' → '15/01/2025'
        }
      ],
      
      // searchFields: Campos en los que se busca cuando el usuario escribe
      // IMPORTANTE: Son los nombres de los campos en el objeto, NO las columnas visibles
      // Ejemplo: Si usuario busca "juan", buscará en item.nombre, item.apellido, etc.
      searchFields: ['nombre', 'apellido', 'cc', 'correo', 'telefono']
    },
    // ============================================
    // CONFIGURACIÓN DEL MÓDULO: PREDIOS
    // ============================================
    predios: {
      service: getPredios,
      title: 'Predios Registrados',
      icon: '🏘️',
      color: 'emerald',
      searchPlaceholder: 'Buscar por dirección, propietario o tipo...',
      columns: [
        { key: 'id', label: 'ID', sortable: true },
        { key: 'direccion', label: 'Dirección', sortable: true },
        { key: 'propietario_nombre', label: 'Propietario', sortable: true },
        { key: 'telefono', label: 'Teléfono', sortable: false },
        { 
          key: 'tipo', 
          label: 'Tipo', 
          type: 'badge',                // Tipo especial: se muestra como badge con color
          sortable: true                // Valores: 'Residencial', 'Comercial', 'Industrial'
        },
        { key: 'fecha_registro', label: 'Fecha Registro', type: 'date', sortable: true }
      ],
      searchFields: ['direccion', 'propietario_cc', 'propietario_nombre', 'telefono', 'correo', 'tipo']
    },
    
    // ============================================
    // CONFIGURACIÓN DEL MÓDULO: MATRÍCULAS
    // ============================================
    matriculas: {
      service: getMatriculas,
      title: 'Matrículas Registradas',
      icon: '📋',
      color: 'purple',
      searchPlaceholder: 'Buscar por código, dirección o propietario...',
      columns: [
        { key: 'cod_matricula', label: 'Código', sortable: true },
        { key: 'direccion', label: 'Dirección', sortable: true },
        { key: 'propietario_nombre', label: 'Propietario', sortable: true },
        { key: 'tipo_predio', label: 'Tipo', sortable: true },
        { 
          key: 'estado', 
          label: 'Estado', 
          type: 'badge',                // Badge con colores según estado
          sortable: true                // Valores: 'Activa', 'Suspendida', 'Cancelada'
        },
        { key: 'fecha', label: 'Fecha', type: 'date', sortable: true }
      ],
      searchFields: ['cod_matricula', 'direccion', 'propietario_nombre', 'tipo_predio', 'estado']
    },
    
    // ============================================
    // CONFIGURACIÓN DEL MÓDULO: FACTURAS
    // ============================================
    facturas: {
      service: getFacturas,
      title: 'Facturas del Sistema',
      icon: '�',
      color: 'green',
      searchPlaceholder: 'Buscar por cédula, propietario, dirección o código...',
      columns: [
        { key: 'id', label: 'ID', sortable: true },
        { key: 'cedula', label: 'Cédula', sortable: true },
        { key: 'propietario', label: 'Propietario', sortable: true },
        { key: 'direccion', label: 'Dirección', sortable: true },
        { key: 'cod_matricula', label: 'Matrícula', sortable: true },
        { key: 'fecha_creacion', label: 'Fecha Creación', type: 'date', sortable: true },
        { key: 'fecha_vencimiento', label: 'Vencimiento', type: 'date', sortable: true },
        { 
          key: 'valor_mensual', 
          label: 'Valor Mensual', 
          type: 'currency',             // Tipo especial: se formatea como moneda
          sortable: true                // 50000 → '$50.000'
        },
        { 
          key: 'meses_atrasados',       // Campo calculado en el servicio
          label: 'Meses Atrasados',     // Tiene renderizado especial con badges
          sortable: true 
        },
        { key: 'valor_total', label: 'Total a Pagar', type: 'currency', sortable: true },
        { key: 'estado', label: 'Estado', type: 'badge', sortable: true }
      ],
      searchFields: ['cedula', 'propietario', 'direccion', 'cod_matricula', 'estado']
    },
    
    // ============================================
    // CONFIGURACIÓN DEL MÓDULO: SOLICITUDES
    // ============================================
    solicitudes: {
      service: getSolicitudes,
      title: 'Solicitudes de Mantenimiento',
      icon: '📝',
      color: 'indigo',
      searchPlaceholder: 'Buscar por código, dirección o propietario...',
      columns: [
        { key: 'id', label: 'ID', sortable: true },
        { key: 'cod_matricula', label: 'Matrícula', sortable: true },
        { key: 'direccion', label: 'Dirección', sortable: true },
        { key: 'propietario_nombre', label: 'Propietario', sortable: true },
        { key: 'estado', label: 'Estado', type: 'badge', sortable: true },
        { 
          key: 'prioridad', 
          label: 'Prioridad', 
          type: 'badge',                // Badge con colores según prioridad
          sortable: true                // Valores: 'Urgente', 'Alta', 'Media', 'Baja'
        },
        { 
          key: 'observaciones', 
          label: 'Observaciones', 
          sortable: false               // No ordenable (texto largo)
        }
      ],
      searchFields: ['id', 'cod_matricula', 'direccion', 'propietario_nombre', 'estado', 'prioridad']
    }
  };
  
  // ============================================
  // TIPOS DE COLUMNAS EXPLICADOS:
  // ============================================
  // 1. type: 'computed' - Campo calculado en tiempo real
  //    Ejemplo: nombre_completo = nombre + apellido
  //
  // 2. type: 'date' - Se formatea como fecha
  //    Ejemplo: '2025-01-15' → '15/01/2025'
  //
  // 3. type: 'currency' - Se formatea como moneda
  //    Ejemplo: 50000 → '$50.000'
  //
  // 4. type: 'badge' - Se muestra como badge con color
  //    Ejemplo: 'Activa' → badge verde, 'Vencida' → badge rojo
  //
  // 5. Sin type (default) - Se muestra tal cual
  //    Ejemplo: texto, números, IDs

  // ============================================
  // useEffect: CARGA DE DATOS
  // ============================================
  // Este efecto se ejecuta cuando cambia 'dataType' (el módulo activo)
  // PROPÓSITO: Cargar datos automáticamente al cambiar de módulo
  // 
  // FLUJO:
  // 1. Usuario hace clic en "Usuarios"
  // 2. setDataType('usuarios') actualiza el estado
  // 3. React detecta cambio en dataType
  // 4. useEffect se ejecuta
  // 5. Llama a getUsuarios()
  // 6. Actualiza 'data' con los resultados
  // 7. React re-renderiza con nuevos datos
  useEffect(() => {
    // ============================================
    // FUNCIÓN ASÍNCRONA INTERNA
    // ============================================
    // ¿POR QUÉ UNA FUNCIÓN INTERNA?
    // - useEffect no puede ser async directamente
    // - Necesitamos await para esperar la respuesta de Supabase
    // - Solución: Crear función async dentro y ejecutarla
    const fetchData = async () => {
      try {
        // ============================================
        // PASO 1: INICIAR ESTADO DE CARGA
        // ============================================
        setLoading(true);              // Mostrar spinner
        setApiError(null);             // Limpiar errores previos
        
        // ============================================
        // PASO 2: OBTENER CONFIGURACIÓN DEL MÓDULO ACTUAL
        // ============================================
        // Si dataType = 'facturas', obtiene dataConfig['facturas']
        // Resultado: { service: getFacturas, title: '...', columns: [...], ... }
        const config = dataConfig[dataType];

        // ============================================
        // PASO 3: VALIDAR QUE EXISTE LA CONFIGURACIÓN
        // ============================================
        // Verificar que existe la configuración y el servicio
        // Si falta algo, mostrar error y salir
        if (!config || !config.service) {
          setApiError(`Servicio no encontrado para ${dataType}`);
          setData([]);                 // Limpiar datos
          return;                      // Salir de la función
        }

        // ============================================
        // PASO 4: LLAMAR AL SERVICIO
        // ============================================
        // config.service es la función (ej: getFacturas)
        // await espera a que termine la consulta a Supabase
        // result contiene el array de datos
        // EJEMPLO: result = [{id: 1, valor: 50000, ...}, {id: 2, ...}]
        const result = await config.service();
        
        // ============================================
        // PASO 5: VALIDAR QUE RESULT ES UN ARRAY
        // ============================================
        // Operador ternario: condición ? siTrue : siFalse
        // Si result es array, usarlo; si no, usar array vacío
        // ¿POR QUÉ? Evitar errores al hacer .map() más adelante
        const dataArray = Array.isArray(result) ? result : [];
        
        // ============================================
        // PASO 6: ACTUALIZAR ESTADO CON LOS DATOS
        // ============================================
        setData(dataArray);            // Guardar datos en estado
        
        // ============================================
        // PASO 7: RESET DE PÁGINA
        // ============================================
        // Volver a página 1 al cambiar de módulo
        // ¿POR QUÉ RESETEAR?
        // - Usuario está en página 5 de usuarios (50 usuarios)
        // - Cambia a predios (solo 15 predios, 2 páginas)
        // - Sin reset: Intentaría mostrar página 5 (vacía)
        // - Con reset: Muestra página 1 (con datos)
        setCurrentPage(1);
        
      } catch (error) {
        // ============================================
        // MANEJO DE ERRORES
        // ============================================
        // Si algo falla (red, permisos, etc.), capturar el error
        console.error(`Error al cargar ${dataType}:`, error);
        setApiError(`No se pudieron cargar los ${dataType}`);
        setData([]);                   // Limpiar datos
      } finally {
        // ============================================
        // FINALIZAR CARGA
        // ============================================
        // finally se ejecuta SIEMPRE (haya error o no)
        // Garantiza que el spinner se oculte
        setLoading(false);             // Ocultar spinner
      }
    };

    // ============================================
    // EJECUTAR LA FUNCIÓN
    // ============================================
    fetchData();
    
  }, [dataType]);
  // ↑ ARRAY DE DEPENDENCIAS
  // useEffect se ejecuta cuando cambia dataType
  // Solo dataType está en el array, por lo que solo se ejecuta cuando cambia el módulo

  // ============================================
  // FUNCIÓN AUXILIAR: getFieldValue
  // ============================================
  // PROPÓSITO: Obtener el valor de un campo de forma segura
  // 
  // PROBLEMA QUE RESUELVE:
  // - Campos que pueden venir de diferentes fuentes
  // - Campos calculados (nombre_completo = nombre + apellido)
  // - Campos anidados (propietario.nombre)
  // - Valores null/undefined que pueden romper la app
  //
  // PARÁMETROS:
  // - item: Objeto con los datos del registro
  // - fieldKey: Nombre del campo a obtener
  //
  // RETORNA: El valor del campo o '' si no existe
  const getFieldValue = (item, fieldKey) => {
    // ============================================
    // PASO 1: INTENTAR OBTENER VALOR DIRECTO
    // ============================================
    // Acceso dinámico a propiedad: item[fieldKey]
    // Ejemplo: Si fieldKey = 'nombre', obtiene item.nombre
    let value = item[fieldKey];
    
    // ============================================
    // PASO 2: VALIDAR SI EL VALOR EXISTE Y NO ESTÁ VACÍO
    // ============================================
    // Validación triple:
    // 1. value !== undefined: El campo existe en el objeto
    // 2. value !== null: El campo no es null
    // 3. value !== '': El campo no es string vacío
    // Si pasa las 3 validaciones: Retornar el valor directamente (salida rápida)
    if (value !== undefined && value !== null && value !== '') return value;

    // ============================================
    // PASO 3: CAMPOS ALTERNATIVOS/CALCULADOS
    // ============================================
    // Si el valor directo no existe, buscar alternativas
    // Objeto con funciones para campos especiales
    const alternativeFields = {
      // ============================================
      // CAMPO CALCULADO: nombre_completo
      // ============================================
      // Combina nombre y apellido en un solo string
      'nombre_completo': () => {
        const nombre = item.nombre || '';      // Si nombre es null, usar ''
        const apellido = item.apellido || '';  // Si apellido es null, usar ''
        return `${nombre} ${apellido}`.trim(); // Unir y quitar espacios extras
        // EJEMPLOS:
        // nombre='Juan', apellido='Pérez' → 'Juan Pérez'
        // nombre='Juan', apellido=null → 'Juan'
        // nombre=null, apellido='Pérez' → 'Pérez'
        // .trim() quita espacios al inicio y final
      },
      
      // ============================================
      // CAMPO COMPLEJO: propietario
      // ============================================
      // Maneja dos casos:
      // 1. propietario es un objeto (viene del enriquecimiento)
      // 2. propietario es un string o viene de otro campo
      'propietario': () => {
        // CASO 1: propietario es un objeto
        if (item.propietario && typeof item.propietario === 'object') {
          // Combinar nombre y apellido del objeto
          return `${item.propietario.nombre || ''} ${item.propietario.apellido || ''}`.trim();
          // EJEMPLO:
          // item.propietario = { nombre: 'María', apellido: 'García' }
          // → 'María García'
        }
        // CASO 2: propietario es un string o viene de otro campo
        // Cadena de fallbacks: Intenta propietario, luego propietario_nombre, luego ''
        return item.propietario || item.propietario_nombre || '';
        // EJEMPLOS:
        // item.propietario = 'Juan Pérez' → 'Juan Pérez'
        // item.propietario = null, item.propietario_nombre = 'María' → 'María'
        // Ambos null → ''
      },
      
      // ============================================
      // CAMPO COMPLEJO: propietario_nombre
      // ============================================
      // Similar a 'propietario' pero con orden de prioridad diferente
      'propietario_nombre': () => {
        if (item.propietario && typeof item.propietario === 'object') {
          return `${item.propietario.nombre || ''} ${item.propietario.apellido || ''}`.trim();
        }
        return item.propietario_nombre || '';
      }
    };

    // ============================================
    // PASO 4: EJECUTAR FUNCIÓN ALTERNATIVA SI EXISTE
    // ============================================
    // Buscar si hay función para este campo
    if (alternativeFields[fieldKey]) {
      return alternativeFields[fieldKey]();  // Ejecutar la función y retornar resultado
      // EJEMPLO:
      // fieldKey = 'nombre_completo'
      // alternativeFields['nombre_completo']() → ejecuta la función
    }

    // ============================================
    // PASO 5: RETORNAR VALOR ORIGINAL
    // ============================================
    // Si no hay alternativa, retornar el valor original
    // Puede ser null, undefined, o ''
    return value;
  };

  // Renderizar valor de celda
  const renderCellValue = (item, column) => {
    try {
      if (!item || !column) return '-';
      let value = getFieldValue(item, column.key);

      // Caso especial para meses atrasados en facturas
      if (column.key === 'meses_atrasados' && dataType === 'facturas') {
        const meses = parseInt(value) || 0;
        if (meses === 0) {
          return (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border bg-emerald-100 text-emerald-800 border-emerald-200">
              ✓ Al día
            </span>
          );
        } else if (meses === 1) {
          return (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border bg-orange-100 text-orange-800 border-orange-200">
              ⚠ 1 mes
            </span>
          );
        } else {
          return (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border bg-red-100 text-red-800 border-red-200">
              🚨 {meses} meses
            </span>
          );
        }
      }

      switch (column.type) {
        case 'computed':
          return value || '-';
        case 'date':
          return value ? new Date(value).toLocaleDateString('es-ES') : '-';
        case 'currency':
          return value ? `$${parseFloat(value).toLocaleString('es-CO')}` : '$0';
        case 'badge':
          const badgeStyles = {
            'Activa': 'bg-emerald-100 text-emerald-800 border-emerald-200',
            'Suspendida': 'bg-amber-100 text-amber-800 border-amber-200',
            'Cancelada': 'bg-red-100 text-red-800 border-red-200',
            'Pendiente': 'bg-orange-100 text-orange-800 border-orange-200',
            'Pagada': 'bg-emerald-100 text-emerald-800 border-emerald-200',
            'Vencida': 'bg-red-100 text-red-800 border-red-200',
            'En Proceso': 'bg-blue-100 text-blue-800 border-blue-200',
            'Completado': 'bg-emerald-100 text-emerald-800 border-emerald-200',
            'Urgente': 'bg-red-100 text-red-800 border-red-200',
            'Alta': 'bg-orange-100 text-orange-800 border-orange-200',
            'Media': 'bg-yellow-100 text-yellow-800 border-yellow-200',
            'Baja': 'bg-gray-100 text-gray-800 border-gray-200',
            'Residencial': 'bg-blue-100 text-blue-800 border-blue-200',
            'Comercial': 'bg-purple-100 text-purple-800 border-purple-200',
            'Industrial': 'bg-slate-100 text-slate-800 border-slate-200'
          };
          const styleClass = badgeStyles[value] || 'bg-gray-100 text-gray-800 border-gray-200';
          return (
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${styleClass}`}>
              {value || '-'}
            </span>
          );
        default:
          return value !== null && value !== undefined ? value.toString() : '-';
      }
    } catch (error) {
      return '-';
    }
  };

  // Filtrar y ordenar datos
  const processedData = useMemo(() => {
    let filtered = [...data];
    const config = dataConfig[dataType];

    // Aplicar búsqueda
    if (searchTerm && config?.searchFields) {
      filtered = filtered.filter(item =>
        config.searchFields.some(field => {
          const value = getFieldValue(item, field);
          return value?.toString().toLowerCase().includes(searchTerm.toLowerCase());
        })
      );
    }

    // Aplicar filtros específicos
    if (filterType !== 'todos') {
      if (dataType === 'matriculas') {
        if (filterType === 'activas') {
          filtered = filtered.filter(item => item.estado === 'Activa');
        } else if (filterType === 'suspendidas') {
          filtered = filtered.filter(item => item.estado === 'Suspendida');
        } else if (filterType === 'canceladas') {
          filtered = filtered.filter(item => item.estado === 'Cancelada');
        }
      } else if (dataType === 'facturas') {
        if (filterType === 'pendientes') {
          filtered = filtered.filter(item => item.estado === 'Pendiente');
        } else if (filterType === 'vencidas') {
          filtered = filtered.filter(item => item.estado === 'Vencida');
        }
      } else if (dataType === 'solicitudes' && filterType === 'pendientes') {
        filtered = filtered.filter(item => item.estado === 'Pendiente');
      }
    }

    // Aplicar ordenamiento
    if (sortConfig.key) {
      filtered.sort((a, b) => {
        const aValue = getFieldValue(a, sortConfig.key);
        const bValue = getFieldValue(b, sortConfig.key);

        if (aValue === null || aValue === undefined) return 1;
        if (bValue === null || bValue === undefined) return -1;

        if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return filtered;
  }, [data, searchTerm, filterType, sortConfig, dataType]);

  // Paginación
  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return processedData.slice(startIndex, startIndex + itemsPerPage);
  }, [processedData, currentPage, itemsPerPage]);

  const totalPages = Math.ceil(processedData.length / itemsPerPage);

  // Manejar ordenamiento
  const handleSort = (key) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  // Obtener opciones de filtro
  const getFilterOptions = () => {
    const baseOptions = [{ value: 'todos', label: 'Todos' }];

    switch (dataType) {
      case 'matriculas':
        return [
          ...baseOptions,
          { value: 'activas', label: 'Activas' },
          { value: 'suspendidas', label: 'Suspendidas' },
          { value: 'canceladas', label: 'Canceladas' }
        ];
      case 'facturas':
        return [
          ...baseOptions,
          { value: 'pendientes', label: 'Pendientes' },
          { value: 'vencidas', label: 'Vencidas' }
        ];
      case 'solicitudes':
        return [...baseOptions, { value: 'pendientes', label: 'Pendientes' }];
      default:
        return baseOptions;
    }
  };

  // Estadísticas rápidas
  const stats = useMemo(() => {
    if (dataType === 'facturas') {
      const pendientes = data.filter(f => f.estado === 'Pendiente').length;
      const vencidas = data.filter(f => f.estado === 'Vencida').length;
      const totalDeuda = data
        .filter(f => f.estado !== 'Pagada')
        .reduce((sum, f) => sum + (parseFloat(f.valor_total) || 0), 0);
      return { pendientes, vencidas, totalDeuda };
    }
    return null;
  }, [data, dataType]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header Profesional */}
      <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 shadow-xl">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-white mb-2">
                Sistema de Acueducto
              </h1>
              <p className="text-blue-100 text-lg">Panel de Administración Integral</p>
            </div>
            <div className="hidden md:flex items-center gap-4">
              <div className="bg-white/20 backdrop-blur-sm rounded-xl px-4 py-2 text-white">
                <div className="text-xs opacity-80">Total Registros</div>
                <div className="text-2xl font-bold">{data.length}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Tarjetas de Navegación Mejoradas */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
          <button
            onClick={() => setDataType('usuarios')}
            className={`group relative overflow-hidden rounded-2xl p-6 transition-all duration-300 transform hover:scale-105 hover:shadow-2xl ${dataType === 'usuarios'
              ? 'bg-gradient-to-br from-blue-500 to-blue-600 text-white shadow-xl'
              : 'bg-white hover:bg-gray-50 text-gray-700 shadow-lg'
              }`}
          >
            <div className="text-4xl mb-3">👥</div>
            <div className={`text-sm font-semibold ${dataType === 'usuarios' ? 'text-white' : 'text-gray-900'}`}>
              Usuarios
            </div>
            <div className={`text-2xl font-bold mt-1 ${dataType === 'usuarios' ? 'text-white' : 'text-blue-600'}`}>
              {data.length > 0 && dataType === 'usuarios' ? data.length : ''}
            </div>
          </button>

          <button
            onClick={() => setDataType('predios')}
            className={`group relative overflow-hidden rounded-2xl p-6 transition-all duration-300 transform hover:scale-105 hover:shadow-2xl ${dataType === 'predios'
              ? 'bg-gradient-to-br from-emerald-500 to-emerald-600 text-white shadow-xl'
              : 'bg-white hover:bg-gray-50 text-gray-700 shadow-lg'
              }`}
          >
            <div className="text-4xl mb-3">🏘️</div>
            <div className={`text-sm font-semibold ${dataType === 'predios' ? 'text-white' : 'text-gray-900'}`}>
              Predios
            </div>
            <div className={`text-2xl font-bold mt-1 ${dataType === 'predios' ? 'text-white' : 'text-emerald-600'}`}>
              {data.length > 0 && dataType === 'predios' ? data.length : ''}
            </div>
          </button>

          <button
            onClick={() => setDataType('matriculas')}
            className={`group relative overflow-hidden rounded-2xl p-6 transition-all duration-300 transform hover:scale-105 hover:shadow-2xl ${dataType === 'matriculas'
              ? 'bg-gradient-to-br from-purple-500 to-purple-600 text-white shadow-xl'
              : 'bg-white hover:bg-gray-50 text-gray-700 shadow-lg'
              }`}
          >
            <div className="text-4xl mb-3">📋</div>
            <div className={`text-sm font-semibold ${dataType === 'matriculas' ? 'text-white' : 'text-gray-900'}`}>
              Matrículas
            </div>
            <div className={`text-2xl font-bold mt-1 ${dataType === 'matriculas' ? 'text-white' : 'text-purple-600'}`}>
              {data.length > 0 && dataType === 'matriculas' ? data.length : ''}
            </div>
          </button>

          <button
            onClick={() => setDataType('facturas')}
            className={`group relative overflow-hidden rounded-2xl p-6 transition-all duration-300 transform hover:scale-105 hover:shadow-2xl ${dataType === 'facturas'
              ? 'bg-gradient-to-br from-green-500 to-green-600 text-white shadow-xl'
              : 'bg-white hover:bg-gray-50 text-gray-700 shadow-lg'
              }`}
          >
            <div className="text-4xl mb-3">💰</div>
            <div className={`text-sm font-semibold ${dataType === 'facturas' ? 'text-white' : 'text-gray-900'}`}>
              Facturas
            </div>
            <div className={`text-2xl font-bold mt-1 ${dataType === 'facturas' ? 'text-white' : 'text-green-600'}`}>
              {data.length > 0 && dataType === 'facturas' ? data.length : ''}
            </div>
          </button>

          <button
            onClick={() => setDataType('solicitudes')}
            className={`group relative overflow-hidden rounded-2xl p-6 transition-all duration-300 transform hover:scale-105 hover:shadow-2xl ${dataType === 'solicitudes'
              ? 'bg-gradient-to-br from-indigo-500 to-indigo-600 text-white shadow-xl'
              : 'bg-white hover:bg-gray-50 text-gray-700 shadow-lg'
              }`}
          >
            <div className="text-4xl mb-3">📝</div>
            <div className={`text-sm font-semibold ${dataType === 'solicitudes' ? 'text-white' : 'text-gray-900'}`}>
              Solicitudes
            </div>
            <div className={`text-2xl font-bold mt-1 ${dataType === 'solicitudes' ? 'text-white' : 'text-indigo-600'}`}>
              {data.length > 0 && dataType === 'solicitudes' ? data.length : ''}
            </div>
          </button>
        </div>

        {/* Estadísticas Rápidas para Facturas */}
        {dataType === 'facturas' && stats && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl p-6 text-white shadow-lg">
              <div className="text-sm opacity-90 mb-1">Facturas Pendientes</div>
              <div className="text-3xl font-bold">{stats.pendientes}</div>
            </div>
            <div className="bg-gradient-to-br from-red-500 to-red-600 rounded-xl p-6 text-white shadow-lg">
              <div className="text-sm opacity-90 mb-1">Facturas Vencidas</div>
              <div className="text-3xl font-bold">{stats.vencidas}</div>
            </div>
            <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-6 text-white shadow-lg">
              <div className="text-sm opacity-90 mb-1">Total Deuda</div>
              <div className="text-3xl font-bold">${stats.totalDeuda.toLocaleString('es-CO')}</div>
            </div>
          </div>
        )}

        {/* Panel de Tabla Profesional */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          {/* Barra de Herramientas */}
          <div className="bg-gradient-to-r from-gray-50 to-gray-100 p-6 border-b border-gray-200">
            <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-lg ${dataType === 'usuarios' ? 'bg-gradient-to-br from-blue-500 to-blue-600' :
                  dataType === 'predios' ? 'bg-gradient-to-br from-emerald-500 to-emerald-600' :
                    dataType === 'matriculas' ? 'bg-gradient-to-br from-purple-500 to-purple-600' :
                      dataType === 'facturas' ? 'bg-gradient-to-br from-green-500 to-green-600' :
                        'bg-gradient-to-br from-indigo-500 to-indigo-600'
                  }`}>
                  <span className="text-2xl">{dataConfig[dataType].icon}</span>
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">{dataConfig[dataType].title}</h2>
                  <p className="text-sm text-gray-600">{processedData.length} registros encontrados</p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
                {/* Búsqueda */}
                <div className="relative flex-1 lg:w-80">
                  <input
                    type="text"
                    placeholder={dataConfig[dataType].searchPlaceholder}
                    value={searchTerm}
                    onChange={(e) => {
                      setSearchTerm(e.target.value);
                      setCurrentPage(1);
                    }}
                    className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  />
                  <svg className="absolute left-3 top-3 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>

                {/* Filtro */}
                <select
                  value={filterType}
                  onChange={(e) => {
                    setFilterType(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white"
                >
                  {getFilterOptions().map(option => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </select>

                {/* Items por página */}
                <select
                  value={itemsPerPage}
                  onChange={(e) => {
                    setItemsPerPage(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  className="px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white"
                >
                  <option value={10}>10 por página</option>
                  <option value={25}>25 por página</option>
                  <option value={50}>50 por página</option>
                  <option value={100}>100 por página</option>
                </select>
              </div>
            </div>
          </div>

          {/* Tabla */}
          <div className="overflow-x-auto">
            {loading ? (
              <div className="flex items-center justify-center py-20">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
              </div>
            ) : apiError ? (
              <div className="text-center py-20">
                <div className="text-red-500 text-lg mb-2">⚠️ Error</div>
                <p className="text-gray-600">{apiError}</p>
              </div>
            ) : paginatedData.length === 0 ? (
              <div className="text-center py-20">
                <div className="text-gray-400 text-6xl mb-4">📭</div>
                <p className="text-gray-600 text-lg">No se encontraron registros</p>
              </div>
            ) : (
              <table className="w-full">
                <thead className="bg-gray-50 border-b-2 border-gray-200">
                  <tr>
                    {dataConfig[dataType].columns.map(column => (
                      <th
                        key={column.key}
                        onClick={() => column.sortable && handleSort(column.key)}
                        className={`px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider ${column.sortable ? 'cursor-pointer hover:bg-gray-100 transition-colors' : ''
                          }`}
                      >
                        <div className="flex items-center gap-2">
                          {column.label}
                          {column.sortable && (
                            <span className="text-gray-400">
                              {sortConfig.key === column.key ? (
                                sortConfig.direction === 'asc' ? '↑' : '↓'
                              ) : '↕'}
                            </span>
                          )}
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {paginatedData.map((item, index) => (
                    <tr
                      key={item.id || index}
                      className="hover:bg-blue-50 transition-colors duration-150"
                    >
                      {dataConfig[dataType].columns.map(column => (
                        <td key={column.key} className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {renderCellValue(item, column)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Paginación */}
          {!loading && !apiError && totalPages > 1 && (
            <div className="bg-gray-50 px-6 py-4 border-t border-gray-200">
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-700">
                  Mostrando <span className="font-semibold">{(currentPage - 1) * itemsPerPage + 1}</span> a{' '}
                  <span className="font-semibold">{Math.min(currentPage * itemsPerPage, processedData.length)}</span> de{' '}
                  <span className="font-semibold">{processedData.length}</span> registros
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                    disabled={currentPage === 1}
                    className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  >
                    Anterior
                  </button>

                  {/* Números de página */}
                  <div className="hidden sm:flex gap-2">
                    {[...Array(Math.min(5, totalPages))].map((_, i) => {
                      let pageNum;
                      if (totalPages <= 5) {
                        pageNum = i + 1;
                      } else if (currentPage <= 3) {
                        pageNum = i + 1;
                      } else if (currentPage >= totalPages - 2) {
                        pageNum = totalPages - 4 + i;
                      } else {
                        pageNum = currentPage - 2 + i;
                      }

                      return (
                        <button
                          key={pageNum}
                          onClick={() => setCurrentPage(pageNum)}
                          className={`px-4 py-2 border rounded-lg text-sm font-medium transition-all ${currentPage === pageNum
                            ? 'bg-blue-600 text-white border-blue-600'
                            : 'border-gray-300 text-gray-700 bg-white hover:bg-gray-50'
                            }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                    disabled={currentPage === totalPages}
                    className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  >
                    Siguiente
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
