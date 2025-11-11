# HOMEPAGE.JSX - PARTE 4: FUNCIONES AUXILIARES
## EXPLICACIÓN DETALLADA

```javascript
// ============================================
// FUNCIÓN: getFieldValue
// ============================================
// PROPÓSITO: Obtener el valor de un campo de forma segura
// PROBLEMA QUE RESUELVE:
//   - Campos que pueden venir de diferentes fuentes
//   - Campos calculados (nombre_completo = nombre + apellido)
//   - Campos anidados (propietario.nombre)
//   - Valores null/undefined

const getFieldValue = (item, fieldKey) => {
  // ============================================
  // PASO 1: INTENTAR OBTENER VALOR DIRECTO
  // ============================================
  let value = item[fieldKey];
  // EJEMPLO: item = { nombre: 'Juan', cc: '123456' }
  //          fieldKey = 'nombre'
  //          value = 'Juan'
  
  // ============================================
  // PASO 2: VALIDAR SI EL VALOR EXISTE Y NO ESTÁ VACÍO
  // ============================================
  if (value !== undefined && value !== null && value !== '') return value;
  // Si el valor existe y no está vacío, retornarlo directamente
  // CASOS QUE PASAN: 'Juan', 123, true
  // CASOS QUE NO PASAN: undefined, null, ''

  // ============================================
  // PASO 3: CAMPOS ALTERNATIVOS/CALCULADOS
  // ============================================
  // Si el valor directo no existe, buscar alternativas
  const alternativeFields = {
    // ============================================
    // CAMPO: nombre_completo
    // ============================================
    'nombre_completo': () => {
      // Combinar nombre y apellido
      const nombre = item.nombre || '';      // Si nombre es null, usar ''
      const apellido = item.apellido || '';  // Si apellido es null, usar ''
      return `${nombre} ${apellido}`.trim(); // Unir y quitar espacios extras
      // EJEMPLO: nombre='Juan', apellido='Pérez' → 'Juan Pérez'
      // EJEMPLO: nombre='Juan', apellido=null → 'Juan'
      // .trim() quita espacios al inicio y final
    },
    
    // ============================================
    // CAMPO: propietario
    // ============================================
    'propietario': () => {
      // CASO 1: propietario es un objeto (viene de enriquecimiento)
      if (item.propietario && typeof item.propietario === 'object') {
        return `${item.propietario.nombre || ''} ${item.propietario.apellido || ''}`.trim();
        // EJEMPLO: item.propietario = { nombre: 'María', apellido: 'García' }
        //          → 'María García'
      }
      // CASO 2: propietario es un string o viene de otro campo
      return item.propietario || item.propietario_nombre || '';
      // OPERADOR ||: Retorna el primer valor que no sea falsy
      // EJEMPLO: item.propietario = null, item.propietario_nombre = 'Juan'
      //          → 'Juan'
    },
    
    // ============================================
    // CAMPO: propietario_nombre
    // ============================================
    'propietario_nombre': () => {
      // Similar a 'propietario' pero con orden diferente de prioridad
      if (item.propietario && typeof item.propietario === 'object') {
        return `${item.propietario.nombre || ''} ${item.propietario.apellido || ''}`.trim();
      }
      return item.propietario_nombre || '';
    }
  };

  // ============================================
  // PASO 4: EJECUTAR FUNCIÓN ALTERNATIVA SI EXISTE
  // ============================================
  if (alternativeFields[fieldKey]) {
    return alternativeFields[fieldKey]();
    // Si existe una función para este campo, ejecutarla
    // EJEMPLO: fieldKey = 'nombre_completo'
    //          → Ejecuta alternativeFields['nombre_completo']()
  }

  // ============================================
  // PASO 5: RETORNAR VALOR ORIGINAL (PUEDE SER NULL)
  // ============================================
  return value;
  // Si no hay alternativa, retornar el valor original
  // Puede ser null, undefined, o ''
};

// ============================================
// FUNCIÓN: renderCellValue
// ============================================
// PROPÓSITO: Renderizar el valor de una celda según su tipo
// PARÁMETROS:
//   - item: Objeto con los datos del registro
//   - column: Objeto con la configuración de la columna

const renderCellValue = (item, column) => {
  try {
    // ============================================
    // VALIDACIÓN INICIAL
    // ============================================
    if (!item || !column) return '-';
    // Si no hay item o columna, mostrar guión
    
    // ============================================
    // OBTENER VALOR DEL CAMPO
    // ============================================
    let value = getFieldValue(item, column.key);
    // Usar la función anterior para obtener el valor

    // ============================================
    // CASO ESPECIAL: MESES ATRASADOS EN FACTURAS
    // ============================================
    if (column.key === 'meses_atrasados' && dataType === 'facturas') {
      const meses = parseInt(value) || 0;
      // Convertir a número entero, si falla usar 0
      
      if (meses === 0) {
        // ✓ AL DÍA (0 meses atrasados)
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border bg-emerald-100 text-emerald-800 border-emerald-200">
            ✓ Al día
          </span>
        );
      } else if (meses === 1) {
        // ⚠ 1 MES ATRASADO
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border bg-orange-100 text-orange-800 border-orange-200">
            ⚠ 1 mes
          </span>
        );
      } else {
        // 🚨 MÚLTIPLES MESES ATRASADOS
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border bg-red-100 text-red-800 border-red-200">
            🚨 {meses} meses
          </span>
        );
      }
    }

    // ============================================
    // RENDERIZADO SEGÚN TIPO DE COLUMNA
    // ============================================
    switch (column.type) {
      // ============================================
      // TIPO: computed (calculado)
      // ============================================
      case 'computed':
        return value || '-';
        // Mostrar valor o guión si está vacío
        
      // ============================================
      // TIPO: date (fecha)
      // ============================================
      case 'date':
        return value ? new Date(value).toLocaleDateString('es-ES') : '-';
        // CONVERSIÓN:
        // 1. new Date(value): Convertir string a objeto Date
        // 2. toLocaleDateString('es-ES'): Formatear en español
        // EJEMPLO: '2025-01-15' → '15/01/2025'
        
      // ============================================
      // TIPO: currency (moneda)
      // ============================================
      case 'currency':
        return value ? `${parseFloat(value).toLocaleString('es-CO')}` : '$0';
        // CONVERSIÓN:
        // 1. parseFloat(value): Convertir a número decimal
        // 2. toLocaleString('es-CO'): Formatear con separadores colombianos
        // EJEMPLO: 50000 → '50.000'
        // NOTA: El símbolo $ se agrega manualmente
        
      // ============================================
      // TIPO: badge (etiqueta con color)
      // ============================================
      case 'badge':
        // OBJETO CON ESTILOS PARA CADA VALOR
        const badgeStyles = {
          // ESTADOS DE MATRÍCULAS
          'Activa': 'bg-emerald-100 text-emerald-800 border-emerald-200',
          'Suspendida': 'bg-amber-100 text-amber-800 border-amber-200',
          'Cancelada': 'bg-red-100 text-red-800 border-red-200',
          
          // ESTADOS DE FACTURAS
          'Pendiente': 'bg-orange-100 text-orange-800 border-orange-200',
          'Pagada': 'bg-emerald-100 text-emerald-800 border-emerald-200',
          'Vencida': 'bg-red-100 text-red-800 border-red-200',
          
          // ESTADOS DE SOLICITUDES
          'En Proceso': 'bg-blue-100 text-blue-800 border-blue-200',
          'Completado': 'bg-emerald-100 text-emerald-800 border-emerald-200',
          
          // PRIORIDADES
          'Urgente': 'bg-red-100 text-red-800 border-red-200',
          'Alta': 'bg-orange-100 text-orange-800 border-orange-200',
          'Media': 'bg-yellow-100 text-yellow-800 border-yellow-200',
          'Baja': 'bg-gray-100 text-gray-800 border-gray-200',
          
          // TIPOS DE PREDIO
          'Residencial': 'bg-blue-100 text-blue-800 border-blue-200',
          'Comercial': 'bg-purple-100 text-purple-800 border-purple-200',
          'Industrial': 'bg-slate-100 text-slate-800 border-slate-200'
        };
        
        // Obtener estilo o usar gris por defecto
        const styleClass = badgeStyles[value] || 'bg-gray-100 text-gray-800 border-gray-200';
        
        return (
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${styleClass}`}>
            {value || '-'}
          </span>
        );
        
      // ============================================
      // TIPO: default (sin tipo especial)
      // ============================================
      default:
        return value !== null && value !== undefined ? value.toString() : '-';
        // Convertir a string o mostrar guión
        // .toString() asegura que números y booleanos se muestren correctamente
    }
  } catch (error) {
    // ============================================
    // MANEJO DE ERRORES
    // ============================================
    // Si algo falla en el renderizado, mostrar guión
    // Evita que un error rompa toda la tabla
    return '-';
  }
};
```

## RESUMEN DE TIPOS DE RENDERIZADO

| Tipo | Entrada | Salida | Ejemplo |
|------|---------|--------|---------|
| computed | `{nombre: 'Juan', apellido: 'Pérez'}` | `'Juan Pérez'` | Nombre completo |
| date | `'2025-01-15'` | `'15/01/2025'` | Fecha formateada |
| currency | `50000` | `'50.000'` | Moneda formateada |
| badge | `'Activa'` | `<span class="bg-green...">Activa</span>` | Badge verde |
| default | `'Texto'` | `'Texto'` | Sin formato |

## ¿POR QUÉ ESTAS FUNCIONES?

1. **getFieldValue**: Maneja la complejidad de obtener valores de diferentes fuentes
2. **renderCellValue**: Centraliza la lógica de renderizado, evitando repetir código en cada celda
3. **try-catch**: Asegura que un error en una celda no rompa toda la tabla
