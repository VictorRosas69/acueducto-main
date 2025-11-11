# HOMEPAGE.JSX - PARTE 5: PROCESAMIENTO DE DATOS CON useMemo
## EXPLICACIÓN DETALLADA

```javascript
// ============================================
// useMemo #1: PROCESAR DATOS (FILTRAR Y ORDENAR)
// ============================================
// PROPÓSITO: Aplicar búsqueda, filtros y ordenamiento a los datos
// ¿POR QUÉ useMemo?: Evitar recalcular en cada render
// DEPENDENCIAS: [data, searchTerm, filterType, sortConfig, dataType]

const processedData = useMemo(() => {
  // ============================================
  // PASO 1: COPIAR DATOS ORIGINALES
  // ============================================
  let filtered = [...data];
  // SPREAD OPERATOR (...): Crea una copia del array
  // ¿POR QUÉ COPIAR?
  // - No mutar el array original
  // - Evitar efectos secundarios
  // - Mantener data intacto para otros usos
  
  const config = dataConfig[dataType];
  // Obtener configuración del módulo actual

  // ============================================
  // PASO 2: APLICAR BÚSQUEDA
  // ============================================
  if (searchTerm && config?.searchFields) {
    // Solo buscar si hay término y campos configurados
    
    filtered = filtered.filter(item =>
      // .filter(): Retorna nuevo array con items que cumplan la condición
      
      config.searchFields.some(field => {
        // .some(): Retorna true si AL MENOS UN campo coincide
        // EJEMPLO: searchFields = ['nombre', 'apellido', 'cc']
        //          Si 'nombre' coincide, retorna true (no revisa los demás)
        
        const value = getFieldValue(item, field);
        // Obtener valor del campo de forma segura
        
        return value?.toString().toLowerCase().includes(searchTerm.toLowerCase());
        // CADENA DE OPERACIONES:
        // 1. value?.toString(): Convertir a string (? evita error si es null)
        // 2. .toLowerCase(): Convertir a minúsculas
        // 3. .includes(searchTerm.toLowerCase()): Buscar coincidencia
        //
        // EJEMPLO:
        // value = 'Juan Pérez'
        // searchTerm = 'juan'
        // 'juan pérez'.includes('juan') → true
        //
        // VENTAJAS:
        // - Búsqueda insensible a mayúsculas
        // - Búsqueda parcial ('juan' encuentra 'Juan Pérez')
      })
    );
  }

  // ============================================
  // PASO 3: APLICAR FILTROS ESPECÍFICOS
  // ============================================
  if (filterType !== 'todos') {
    // Solo filtrar si no es 'todos'
    
    // ============================================
    // FILTROS PARA MATRÍCULAS
    // ============================================
    if (dataType === 'matriculas') {
      if (filterType === 'activas') {
        filtered = filtered.filter(item => item.estado === 'Activa');
      } else if (filterType === 'suspendidas') {
        filtered = filtered.filter(item => item.estado === 'Suspendida');
      } else if (filterType === 'canceladas') {
        filtered = filtered.filter(item => item.estado === 'Cancelada');
      }
    } 
    // ============================================
    // FILTROS PARA FACTURAS
    // ============================================
    else if (dataType === 'facturas') {
      if (filterType === 'pendientes') {
        filtered = filtered.filter(item => item.estado === 'Pendiente');
      } else if (filterType === 'vencidas') {
        filtered = filtered.filter(item => item.estado === 'Vencida');
      }
    } 
    // ============================================
    // FILTROS PARA SOLICITUDES
    // ============================================
    else if (dataType === 'solicitudes' && filterType === 'pendientes') {
      filtered = filtered.filter(item => item.estado === 'Pendiente');
    }
  }

  // ============================================
  // PASO 4: APLICAR ORDENAMIENTO
  // ============================================
  if (sortConfig.key) {
    // Solo ordenar si hay una columna seleccionada
    
    filtered.sort((a, b) => {
      // .sort(): Ordena el array in-place
      // FUNCIÓN COMPARADORA: Recibe dos elementos (a, b)
      // RETORNA:
      //   - Negativo: a va antes que b
      //   - Positivo: b va antes que a
      //   - 0: mantener orden
      
      // ============================================
      // 4.1: OBTENER VALORES A COMPARAR
      // ============================================
      const aValue = getFieldValue(a, sortConfig.key);
      const bValue = getFieldValue(b, sortConfig.key);

      // ============================================
      // 4.2: MANEJAR VALORES NULL/UNDEFINED
      // ============================================
      // Poner valores null/undefined al final
      if (aValue === null || aValue === undefined) return 1;
      if (bValue === null || bValue === undefined) return -1;

      // ============================================
      // 4.3: COMPARAR VALORES
      // ============================================
      if (aValue < bValue) {
        // Si a es menor que b
        return sortConfig.direction === 'asc' ? -1 : 1;
        // ASCENDENTE: a va antes (-1)
        // DESCENDENTE: b va antes (1)
      }
      if (aValue > bValue) {
        // Si a es mayor que b
        return sortConfig.direction === 'asc' ? 1 : -1;
        // ASCENDENTE: b va antes (1)
        // DESCENDENTE: a va antes (-1)
      }
      return 0;
      // Si son iguales, mantener orden
    });
  }

  // ============================================
  // PASO 5: RETORNAR DATOS PROCESADOS
  // ============================================
  return filtered;
  
}, [data, searchTerm, filterType, sortConfig, dataType]);
// ↑ DEPENDENCIAS
// useMemo recalcula solo cuando cambia alguna de estas variables
// OPTIMIZACIÓN: Si el usuario cambia itemsPerPage, NO recalcula
//               (porque itemsPerPage no está en dependencias)

// ============================================
// useMemo #2: PAGINAR DATOS
// ============================================
// PROPÓSITO: Obtener solo los datos de la página actual
// ¿POR QUÉ SEPARADO?: Diferentes dependencias que processedData

const paginatedData = useMemo(() => {
  // ============================================
  // CALCULAR ÍNDICE DE INICIO
  // ============================================
  const startIndex = (currentPage - 1) * itemsPerPage;
  // FÓRMULA: (página - 1) × items por página
  // EJEMPLOS:
  // - Página 1, 10 items: (1-1) × 10 = 0
  // - Página 2, 10 items: (2-1) × 10 = 10
  // - Página 3, 10 items: (3-1) × 10 = 20
  
  // ============================================
  // HACER SLICE DE LOS DATOS
  // ============================================
  return processedData.slice(startIndex, startIndex + itemsPerPage);
  // .slice(inicio, fin): Extrae una porción del array
  // EJEMPLOS:
  // - processedData.slice(0, 10): Items 0-9 (página 1)
  // - processedData.slice(10, 20): Items 10-19 (página 2)
  // - processedData.slice(20, 30): Items 20-29 (página 3)
  
}, [processedData, currentPage, itemsPerPage]);
// ↑ DEPENDENCIAS
// Recalcula cuando cambia:
// - processedData: Nuevos datos filtrados/ordenados
// - currentPage: Usuario cambia de página
// - itemsPerPage: Usuario cambia cantidad por página

// ============================================
// CALCULAR TOTAL DE PÁGINAS
// ============================================
const totalPages = Math.ceil(processedData.length / itemsPerPage);
// Math.ceil(): Redondea hacia arriba
// FÓRMULA: total de registros / items por página
// EJEMPLOS:
// - 47 registros, 10 por página: Math.ceil(47/10) = Math.ceil(4.7) = 5
// - 50 registros, 10 por página: Math.ceil(50/10) = Math.ceil(5.0) = 5
// - 51 registros, 10 por página: Math.ceil(51/10) = Math.ceil(5.1) = 6

// ============================================
// useMemo #3: CALCULAR ESTADÍSTICAS
// ============================================
// PROPÓSITO: Calcular estadísticas para el módulo de facturas
// SOLO SE EJECUTA: Cuando dataType es 'facturas'

const stats = useMemo(() => {
  if (dataType === 'facturas') {
    // ============================================
    // CONTAR FACTURAS PENDIENTES
    // ============================================
    const pendientes = data.filter(f => f.estado === 'Pendiente').length;
    // .filter(): Obtener solo facturas pendientes
    // .length: Contar cuántas son
    
    // ============================================
    // CONTAR FACTURAS VENCIDAS
    // ============================================
    const vencidas = data.filter(f => f.estado === 'Vencida').length;
    
    // ============================================
    // CALCULAR TOTAL DE DEUDA
    // ============================================
    const totalDeuda = data
      .filter(f => f.estado !== 'Pagada')  // Excluir facturas pagadas
      .reduce((sum, f) => sum + (parseFloat(f.valor_total) || 0), 0);
      // .reduce(): Acumular valores
      // PARÁMETROS:
      //   - sum: Acumulador (empieza en 0)
      //   - f: Factura actual
      // OPERACIÓN: sum + valor_total de cada factura
      // EJEMPLO:
      //   Factura 1: $50,000
      //   Factura 2: $75,000
      //   Factura 3: $100,000
      //   Total: $225,000
    
    return { pendientes, vencidas, totalDeuda };
  }
  return null;
  // Si no es módulo de facturas, retornar null
  
}, [data, dataType]);
// ↑ DEPENDENCIAS
// Recalcula cuando cambia data o dataType

// ============================================
// FUNCIÓN: MANEJAR ORDENAMIENTO
// ============================================
const handleSort = (key) => {
  setSortConfig(prev => ({
    // prev: Valor anterior de sortConfig
    
    key,  // Nueva columna a ordenar
    
    // ============================================
    // LÓGICA DE DIRECCIÓN
    // ============================================
    direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    // CONDICIÓN: prev.key === key && prev.direction === 'asc'
    // TRADUCCIÓN: "¿Es la misma columna Y está en ascendente?"
    //
    // SI SÍ: Cambiar a descendente ('desc')
    // SI NO: Poner en ascendente ('asc')
    //
    // FLUJO:
    // 1. Primera vez: key='nombre', direction='asc' (A→Z)
    // 2. Segunda vez: key='nombre', direction='desc' (Z→A)
    // 3. Tercera vez: key='nombre', direction='asc' (A→Z)
    // 4. Cambiar columna: key='fecha', direction='asc'
  }));
};

// ============================================
// FUNCIÓN: OBTENER OPCIONES DE FILTRO
// ============================================
const getFilterOptions = () => {
  const baseOptions = [{ value: 'todos', label: 'Todos' }];
  // Opción por defecto siempre presente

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
      // Para usuarios y predios, solo 'Todos'
  }
};
```

## RESUMEN DE OPTIMIZACIONES

### ¿Por qué 3 useMemo diferentes?

1. **processedData**: Filtrado + Ordenamiento
   - Dependencias: data, searchTerm, filterType, sortConfig, dataType
   - Recalcula cuando cambian los datos o filtros

2. **paginatedData**: Paginación
   - Dependencias: processedData, currentPage, itemsPerPage
   - Recalcula cuando cambia la página o datos procesados

3. **stats**: Estadísticas
   - Dependencias: data, dataType
   - Recalcula solo cuando cambian los datos o el módulo

### Ventaja de separar

Si el usuario cambia de página:
- ✅ paginatedData se recalcula (necesario)
- ❌ processedData NO se recalcula (optimización)
- ❌ stats NO se recalcula (optimización)

## COMPLEJIDAD ALGORÍTMICA

| Operación | Complejidad | Explicación |
|-----------|-------------|-------------|
| Filtrado | O(n) | Recorre todos los registros |
| Búsqueda | O(n × m) | n registros × m campos |
| Ordenamiento | O(n log n) | Algoritmo de ordenamiento |
| Paginación | O(1) | Solo slice de array |
| Estadísticas | O(n) | Recorre todos los registros |

**n** = número de registros
**m** = número de campos de búsqueda
