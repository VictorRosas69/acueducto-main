# HOMEPAGE.JSX - PARTE 1: IMPORTS Y ESTADO
## EXPLICACIÓN DETALLADA DEL CÓDIGO

```javascript
// ============================================
// IMPORTS DE REACT
// ============================================
import { useState, useEffect, useMemo } from 'react';

// useState: Hook para manejar estado local del componente
//   - Permite crear variables que cuando cambian, re-renderizan el componente
//   - Sintaxis: const [valor, setValor] = useState(valorInicial)

// useEffect: Hook para efectos secundarios (side effects)
//   - Se ejecuta después del render
//   - Usado para: llamadas a API, suscripciones, timers
//   - Sintaxis: useEffect(() => { /* código */ }, [dependencias])

// useMemo: Hook para memorización (optimización)
//   - Memoriza el resultado de un cálculo costoso
//   - Solo recalcula cuando sus dependencias cambian
//   - Sintaxis: const valor = useMemo(() => { /* cálculo */ }, [dependencias])

// ============================================
// IMPORTS DE SERVICIOS
// ============================================
import { getUsuarios } from '../services/usuariosService';
import { getPredios } from '../services/prediosService';
import { getMatriculas } from '../services/matriculasService';
import { getFacturas } from '../services/facturasService';
import { getSolicitudes } from '../services/solicitudesService';

// Importar funciones que obtienen datos de Supabase
// Cada función retorna un array de objetos de su respectiva tabla

// ============================================
// COMPONENTE PRINCIPAL
// ============================================
export default function HomePage() {
  
  // ============================================
  // ESTADO DEL COMPONENTE
  // ============================================
  // El estado son variables que React observa
  // Cuando cambian, React re-renderiza el componente
  
  // ESTADO: Datos principales
  const [data, setData] = useState([]);
  // data: Array que contiene los registros actuales (usuarios, predios, etc.)
  // setData: Función para actualizar data
  // []: Valor inicial (array vacío)
  // USO: Almacenar los datos que se muestran en la tabla
  
  // ESTADO: Indicador de carga
  const [loading, setLoading] = useState(true);
  // loading: Boolean que indica si se están cargando datos
  // true: Valor inicial (mostrar spinner al inicio)
  // USO: Mostrar spinner mientras se cargan datos de Supabase
  
  // ESTADO: Término de búsqueda
  const [searchTerm, setSearchTerm] = useState('');
  // searchTerm: String con el texto que el usuario escribe en el buscador
  // '': Valor inicial (vacío)
  // USO: Filtrar registros que coincidan con el término
  
  // ESTADO: Tipo de filtro
  const [filterType, setFilterType] = useState('todos');
  // filterType: String con el filtro seleccionado
  // 'todos': Valor inicial (mostrar todos los registros)
  // VALORES POSIBLES: 'todos', 'activas', 'suspendidas', 'pendientes', etc.
  // USO: Filtrar por estado específico
  
  // ESTADO: Tipo de datos a mostrar
  const [dataType, setDataType] = useState('facturas');
  // dataType: String que indica qué módulo está activo
  // 'facturas': Valor inicial (mostrar facturas al cargar)
  // VALORES POSIBLES: 'usuarios', 'predios', 'matriculas', 'facturas', 'solicitudes'
  // USO: Determinar qué servicio llamar y qué columnas mostrar
  
  // ESTADO: Configuración de ordenamiento
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  // sortConfig: Objeto con información del ordenamiento actual
  // key: Nombre de la columna por la que se ordena (null = sin ordenar)
  // direction: 'asc' (ascendente A→Z) o 'desc' (descendente Z→A)
  // USO: Ordenar la tabla al hacer clic en encabezados
  
  // ESTADO: Página actual
  const [currentPage, setCurrentPage] = useState(1);
  // currentPage: Número de la página actual en la paginación
  // 1: Valor inicial (primera página)
  // USO: Controlar qué registros mostrar en la tabla
  
  // ESTADO: Items por página
  const [itemsPerPage, setItemsPerPage] = useState(10);
  // itemsPerPage: Cantidad de registros a mostrar por página
  // 10: Valor inicial
  // VALORES POSIBLES: 10, 25, 50, 100
  // USO: Calcular el slice de datos para la página actual
  
  // ESTADO: Error de API
  const [apiError, setApiError] = useState(null);
  // apiError: String con mensaje de error o null si no hay error
  // null: Valor inicial (sin error)
  // USO: Mostrar mensaje de error si falla la carga de datos
```

## RESUMEN DE ESTADOS

| Estado | Tipo | Propósito | Valor Inicial |
|--------|------|-----------|---------------|
| data | Array | Almacenar registros | [] |
| loading | Boolean | Indicar carga | true |
| searchTerm | String | Texto de búsqueda | '' |
| filterType | String | Filtro activo | 'todos' |
| dataType | String | Módulo activo | 'facturas' |
| sortConfig | Object | Configuración de orden | {key: null, direction: 'asc'} |
| currentPage | Number | Página actual | 1 |
| itemsPerPage | Number | Registros por página | 10 |
| apiError | String/null | Mensaje de error | null |

## ¿POR QUÉ TANTOS ESTADOS?

Cada estado controla una funcionalidad específica:
- **data**: Los datos a mostrar
- **loading**: La experiencia de carga
- **searchTerm + filterType**: El filtrado de datos
- **sortConfig**: El ordenamiento
- **currentPage + itemsPerPage**: La paginación
- **apiError**: El manejo de errores

Separar en múltiples estados permite:
1. **Reactividad granular**: Solo re-renderizar cuando cambia lo necesario
2. **Código más limpio**: Cada estado tiene un propósito claro
3. **Fácil debugging**: Puedes ver exactamente qué estado cambió
