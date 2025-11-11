# HOMEPAGE.JSX - PARTE 3: useEffect - CARGA DE DATOS
## EXPLICACIÓN DETALLADA

```javascript
// ============================================
// EFECTO: CARGAR DATOS SEGÚN EL TIPO SELECCIONADO
// ============================================
// useEffect se ejecuta cuando cambia 'dataType'
// PROPÓSITO: Cargar datos automáticamente al cambiar de módulo

useEffect(() => {
  // ============================================
  // FUNCIÓN ASÍNCRONA PARA CARGAR DATOS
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
      const config = dataConfig[dataType];
      // EJEMPLO: Si dataType = 'facturas'
      // config = {
      //   service: getFacturas,
      //   title: 'Facturas del Sistema',
      //   ...
      // }

      // ============================================
      // PASO 3: VALIDAR QUE EXISTE LA CONFIGURACIÓN
      // ============================================
      if (!config || !config.service) {
        // Si no existe configuración o servicio, mostrar error
        setApiError(`Servicio no encontrado para ${dataType}`);
        setData([]);                 // Limpiar datos
        return;                      // Salir de la función
      }

      // ============================================
      // PASO 4: LLAMAR AL SERVICIO
      // ============================================
      // config.service es una función (getUsuarios, getPredios, etc.)
      // await espera a que se complete la consulta a Supabase
      const result = await config.service();
      
      // EJEMPLO de result:
      // [
      //   { id: 1, nombre: 'Juan', apellido: 'Pérez', ... },
      //   { id: 2, nombre: 'María', apellido: 'García', ... },
      //   ...
      // ]

      // ============================================
      // PASO 5: VALIDAR QUE RESULT ES UN ARRAY
      // ============================================
      // Operador ternario: condición ? siTrue : siFalse
      // Si result es array, usarlo; si no, usar array vacío
      const dataArray = Array.isArray(result) ? result : [];
      
      // ============================================
      // PASO 6: ACTUALIZAR ESTADO CON LOS DATOS
      // ============================================
      setData(dataArray);            // Guardar datos en estado
      setCurrentPage(1);             // Reset a primera página
      // ¿POR QUÉ RESET A PÁGINA 1?
      // - Al cambiar de módulo, los datos son diferentes
      // - Si estabas en página 5 de usuarios y cambias a predios,
      //   puede que predios solo tenga 2 páginas
      // - Evita mostrar página vacía
      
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
// FLUJO:
// 1. Usuario hace clic en botón "Usuarios"
// 2. setDataType('usuarios') actualiza el estado
// 3. React detecta cambio en dataType
// 4. useEffect se ejecuta
// 5. fetchData() carga los usuarios
// 6. setData() actualiza la tabla
```

## FLUJO COMPLETO DE CARGA

```
┌─────────────────────────────────────────────────────────────┐
│ 1. Usuario hace clic en botón "Facturas"                   │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│ 2. onClick={() => setDataType('facturas')}                 │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│ 3. React detecta cambio en dataType                        │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│ 4. useEffect se ejecuta                                    │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│ 5. setLoading(true) → Muestra spinner                      │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│ 6. config = dataConfig['facturas']                         │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│ 7. result = await getFacturas()                            │
│    → Consulta a Supabase                                   │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│ 8. setData(result) → Actualiza tabla                       │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│ 9. setLoading(false) → Oculta spinner                      │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│ 10. React re-renderiza con nuevos datos                    │
└─────────────────────────────────────────────────────────────┘
```

## PREGUNTAS FRECUENTES

### ¿Por qué no usar async directamente en useEffect?

```javascript
// ❌ INCORRECTO
useEffect(async () => {
  const data = await getFacturas();
}, [dataType]);

// ✅ CORRECTO
useEffect(() => {
  const fetchData = async () => {
    const data = await getFacturas();
  };
  fetchData();
}, [dataType]);
```

**Razón:** useEffect espera que retornes una función de limpieza o nada. Una función async retorna una Promise, lo cual causa errores.

### ¿Por qué usar try-catch-finally?

- **try**: Código que puede fallar
- **catch**: Manejo del error
- **finally**: Código que se ejecuta SIEMPRE (éxito o error)

**Ventaja:** Asegura que `setLoading(false)` se ejecute incluso si hay error.

### ¿Por qué resetear a página 1?

Imagina:
- Estás en página 5 de usuarios (50 usuarios, 10 por página)
- Cambias a predios (solo 15 predios)
- Sin reset: Intentaría mostrar página 5 de predios (vacía)
- Con reset: Muestra página 1 de predios (con datos)
