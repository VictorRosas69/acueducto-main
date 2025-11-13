# HOMEPAGE.JSX - PARTE 2: CONFIGURACIÓN DE DATOS (dataConfig)
## EXPLICACIÓN DETALLADA

```javascript
// ============================================
// CONFIGURACIÓN DE TIPOS DE DATOS
// ============================================
// dataConfig es un objeto que centraliza la configuración de cada módulo
// VENTAJA: Un solo componente puede manejar 5 módulos diferentes
// PATRÓN: Configuración sobre código (Configuration over Code)

const dataConfig = {
  // ============================================
  // CONFIGURACIÓN DE USUARIOS
  // ============================================
  usuarios: {
    // service: Función que obtiene los datos de Supabase
    service: getUsuarios,
    
    // title: Título que se muestra en el panel
    title: 'Usuarios Registrados',
    
    // icon: Emoji que representa el módulo
    icon: '👥',
    
    // color: Color del tema (usado en gradientes y badges)
    color: 'blue',
    
    // searchPlaceholder: Texto de ayuda en búsqueda
    searchPlaceholder: 
      'Buscar por nombre, cédula, teléfono o correo...',
    
    // columns: Array de objetos que define las columnas de la tabla
    columns: [
      { 
        key: 'cc',                    // Nombre del campo en el objeto
        label: 'Cédula',              // Texto del encabezado
        sortable: true                // Si se puede ordenar por esta columna
      },
      { 
        key: 'nombre_completo',
        label: 'Nombre Completo',
        // Campo calculado (no existe en BD)
        type: 'computed',
        // Tipo especial: se calcula en tiempo real
        sortable: true 
      },
      { 
        key: 'telefono', 
        label: 'Teléfono',
        // No ordenable (no tiene sentido ordenar teléfonos)
        sortable: false
      },
      { 
        key: 'correo', 
        label: 'Correo', 
        sortable: true 
      },
      { 
        key: 'fecha', 
        label: 'Fecha Registro',
        // Tipo especial: se formatea como fecha
        type: 'date',
        sortable: true 
      }
    ],
    
    // searchFields: Campos en los que se busca cuando 
    // el usuario escribe
    // IMPORTANTE: Estos son los campos del objeto,
    // no las columnas visibles
    searchFields: [
      'nombre', 'apellido', 'cc', 'correo', 'telefono'
    ]
  },

  // ============================================
  // CONFIGURACIÓN DE PREDIOS
  // ============================================
  predios: {
    service: getPredios,
    title: 'Predios Registrados',
    icon: '🏘️',
    color: 'emerald',
    searchPlaceholder: 
      'Buscar por dirección, propietario o tipo...',
    columns: [
      { key: 'id', label: 'ID', sortable: true },
      { key: 'direccion', label: 'Dirección', sortable: true },
      { key: 'propietario_nombre', label: 'Propietario', sortable: true },
      { key: 'telefono', label: 'Teléfono', sortable: false },
      { 
        key: 'tipo', 
        label: 'Tipo',
        // Tipo especial: se muestra como badge con color
        type: 'badge',
        sortable: true 
      },
      { 
        key: 'fecha_registro', 
        label: 'Fecha Registro', 
        type: 'date', 
        sortable: true 
      }
    ],
    searchFields: [
      'direccion', 'propietario_cc', 'propietario_nombre',
      'telefono', 'correo', 'tipo'
    ]
  },

  // ============================================
  // CONFIGURACIÓN DE MATRÍCULAS
  // ============================================
  matriculas: {
    service: getMatriculas,
    title: 'Matrículas Registradas',
    icon: '📋',
    color: 'purple',
    searchPlaceholder: 
      'Buscar por código, dirección o propietario...',
    columns: [
      { key: 'cod_matricula', label: 'Código', sortable: true },
      { key: 'direccion', label: 'Dirección', sortable: true },
      { key: 'propietario_nombre', label: 'Propietario', sortable: true },
      { key: 'tipo_predio', label: 'Tipo', sortable: true },
      { 
        key: 'estado', 
        label: 'Estado',
        // Badge con colores según estado
        type: 'badge',
        sortable: true 
      },
      { key: 'fecha', label: 'Fecha', type: 'date', sortable: true }
    ],
    searchFields: [
      'cod_matricula', 'direccion', 'propietario_nombre',
      'tipo_predio', 'estado'
    ]
  },

  // ============================================
  // CONFIGURACIÓN DE FACTURAS
  // ============================================
  facturas: {
    service: getFacturas,
    title: 'Facturas del Sistema',
    icon: '💰',
    color: 'green',
    searchPlaceholder: 
      'Buscar por cédula, propietario, dirección o código...',
    columns: [
      { key: 'id', label: 'ID', sortable: true },
      { key: 'cedula', label: 'Cédula', sortable: true },
      { 
        key: 'propietario', 
        label: 'Propietario', 
        sortable: true 
      },
      { 
        key: 'direccion', 
        label: 'Dirección', 
        sortable: true 
      },
      { 
        key: 'cod_matricula', 
        label: 'Matrícula', 
        sortable: true 
      },
      { 
        key: 'fecha_creacion', 
        label: 'Fecha Creación', 
        type: 'date', 
        sortable: true 
      },
      { 
        key: 'fecha_vencimiento', 
        label: 'Vencimiento', 
        type: 'date', 
        sortable: true 
      },
      { 
        key: 'valor_mensual', 
        label: 'Valor Mensual',
        // Tipo especial: se formatea como moneda
        type: 'currency',
        sortable: true 
      },
      { 
        key: 'meses_atrasados',
        label: 'Meses Atrasados',
        // Campo calculado en el servicio
        sortable: true 
      },
      { 
        key: 'valor_total', 
        label: 'Total a Pagar', 
        type: 'currency', 
        sortable: true 
      },
      { key: 'estado', label: 'Estado', type: 'badge', sortable: true }
    ],
    searchFields: [
      'cedula', 'propietario', 'direccion',
      'cod_matricula', 'estado'
    ]
  },

  // ============================================
  // CONFIGURACIÓN DE SOLICITUDES
  // ============================================
  solicitudes: {
    service: getSolicitudes,
    title: 'Solicitudes de Mantenimiento',
    icon: '📝',
    color: 'indigo',
    searchPlaceholder: 
      'Buscar por código, dirección o propietario...',
    columns: [
      { key: 'id', label: 'ID', sortable: true },
      { key: 'cod_matricula', label: 'Matrícula', sortable: true },
      { key: 'direccion', label: 'Dirección', sortable: true },
      { key: 'propietario_nombre', label: 'Propietario', sortable: true },
      { key: 'estado', label: 'Estado', type: 'badge', sortable: true },
      { 
        key: 'prioridad', 
        label: 'Prioridad',
        // Badge con colores según prioridad
        type: 'badge',
        sortable: true 
      },
      { 
        key: 'observaciones', 
        label: 'Observaciones',
        // No ordenable (texto largo)
        sortable: false
      }
    ],
    searchFields: [
      'id', 'cod_matricula', 'direccion',
      'propietario_nombre', 'estado', 'prioridad'
    ]
  }
};
```

## TIPOS DE COLUMNAS

### 1. **type: 'computed'**
- Campo que no existe en la BD
- Se calcula en tiempo real
- Ejemplo: `nombre_completo` = `nombre` + `apellido`

### 2. **type: 'date'**
- Campo de fecha
- Se formatea con `toLocaleDateString('es-ES')`
- Ejemplo: `2025-01-15` → `15/01/2025`

### 3. **type: 'currency'**
- Campo monetario
- Se formatea con `toLocaleString('es-CO')`
- Ejemplo: `50000` → `$50.000`

### 4. **type: 'badge'**
- Campo que se muestra como badge con color
- Colores según el valor (Activa=verde, Vencida=rojo, etc.)

### 5. **Sin type (default)**
- Se muestra tal cual
- Ejemplo: texto, números, IDs

## VENTAJAS DE dataConfig

1. **DRY (Don't Repeat Yourself)**
   - Un solo componente para 5 módulos
   - No duplicar código de tabla

2. **Mantenibilidad**
   - Cambiar configuración sin tocar lógica
   - Agregar columna = agregar objeto al array

3. **Escalabilidad**
   - Agregar nuevo módulo = agregar configuración
   - No modificar el componente principal

4. **Claridad**
   - Toda la configuración en un solo lugar
   - Fácil de entender qué hace cada módulo
