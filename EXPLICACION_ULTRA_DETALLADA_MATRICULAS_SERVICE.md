# 🔍 SERVICIO DE MATRÍCULAS - EXPLICACIÓN ULTRA DETALLADA
## LÍNEA POR LÍNEA - FUNCIONAMIENTO COMPLETO

---

## 📚 ÍNDICE

1. [¿Qué es una Matrícula?](#qué-es-una-matrícula)
2. [Estructura de la Base de Datos](#estructura-de-la-base-de-datos)
3. [Import y Configuración](#import-y-configuración)
4. [Función getMatriculas (Principal)](#función-getmatriculas)
5. [Función getMatriculaById](#función-getmatriculabyid)
6. [Función getMatriculaByCodigo](#función-getmatriculabycodigo)
7. [Función createMatricula](#función-creatematricula)
8. [Función updateMatricula](#función-updatematricula)
9. [Función deleteMatricula](#función-deletematricula)
10. [Casos de Uso Reales](#casos-de-uso-reales)
11. [Flujos Completos](#flujos-completos)

---

## 🎯 ¿QUÉ ES UNA MATRÍCULA?

### Concepto de Negocio

Una **matrícula** es el **registro oficial** del servicio de acueducto para un predio específico.

**Analogía**: Es como el "contrato" o "cuenta" del servicio de agua.

### Características de una Matrícula

```javascript
{
  id: 1,                          // ID único en la base de datos
  cod_matricula: 'MAT-001',       // Código único legible (como número de cuenta)
  id_predio: 5,                   // Predio al que pertenece
  estado: 'Activa',               // Estado actual del servicio
  fecha: '2025-01-15'             // Fecha de registro
}
```

### Estados Posibles

1. **Activa**: Servicio funcionando normalmente
   - El predio recibe agua
   - Se generan facturas mensuales
   - Puede hacer solicitudes de mantenimiento

2. **Suspendida**: Servicio temporalmente detenido
   - Razones: Mora en pagos, mantenimiento, etc.
   - No recibe agua
   - No se generan nuevas facturas
   - Puede reactivarse

3. **Cancelada**: Servicio terminado definitivamente
   - Predio cerrado o cambio de propietario
   - No se puede reactivar (debe crear nueva matrícula)

### ¿Por qué es Importante?

- **Identificación única**: Cada predio tiene una matrícula
- **Referencia para facturas**: Las facturas se asocian a la matrícula
- **Referencia para solicitudes**: Las solicitudes se asocian a la matrícula
- **Control del servicio**: Permite activar/suspender/cancelar el servicio

---

## 🗄️ ESTRUCTURA DE LA BASE DE DATOS

### Tabla: matriculas

```sql
CREATE TABLE matriculas (
  id SERIAL PRIMARY KEY,              -- ID autoincremental
  cod_matricula VARCHAR(50) UNIQUE,   -- Código único (ej: 'MAT-001')
  id_predio INTEGER,                  -- Referencia al predio
  estado VARCHAR(20),                 -- 'Activa', 'Suspendida', 'Cancelada'
  fecha DATE,                         -- Fecha de registro
  FOREIGN KEY (id_predio) REFERENCES predios(id)
);
```

### Relaciones

```
Usuario (cc: '123456')
    ↓ propietario_cc
Predio (id: 5, direccion: 'Calle 10')
    ↓ id_predio
Matrícula (cod_matricula: 'MAT-001')
    ↓ cod_matricula
Factura / Solicitud
```

**Explicación de la cadena**:
1. Un **usuario** es dueño de un **predio**
2. Un **predio** tiene una **matrícula** (registro del servicio)
3. Una **matrícula** genera **facturas** y puede tener **solicitudes**

### Ejemplo Real

```javascript
// Usuario
{
  cc: '123456',
  nombre: 'Juan',
  apellido: 'Pérez'
}

// Predio (propiedad del usuario)
{
  id: 5,
  direccion: 'Calle 10 #20-30',
  propietario_cc: '123456',
  tipo: 'Residencial'
}

// Matrícula (servicio del predio)
{
  id: 1,
  cod_matricula: 'MAT-001',
  id_predio: 5,
  estado: 'Activa',
  fecha: '2025-01-15'
}

// Factura (cobro de la matrícula)
{
  id: 10,
  cod_matricula: 'MAT-001',
  valor: 50000,
  estado: 'Pendiente'
}
```

---

## 📦 IMPORT Y CONFIGURACIÓN

```javascript
import { supabase } from '../config/supabase';
```

### ¿Qué es supabase?

**supabase** es el cliente que se conecta a la base de datos.

**Viene de**: `src/config/supabase.js`

**Contiene**:
```javascript
export const supabase = createClient(
  'https://tu-proyecto.supabase.co',  // URL del proyecto
  'tu-clave-publica'                   // Clave de acceso
);
```

### ¿Qué puedes hacer con supabase?

```javascript
// Consultar datos
supabase.from('matriculas').select('*')

// Insertar datos
supabase.from('matriculas').insert([{...}])

// Actualizar datos
supabase.from('matriculas').update({...}).eq('id', 1)

// Eliminar datos
supabase.from('matriculas').delete().eq('id', 1)
```

---

## 🔍 FUNCIÓN getMatriculas (PRINCIPAL)

### Propósito

Obtener TODAS las matrículas con información completa (predio y propietario).

### Firma de la Función

```javascript
export const getMatriculas = async () => {
```

**Desglose**:
- `export const`: Exporta la función para usarla en otros archivos
- `getMatriculas`: Nombre de la función
- `async`: Función asíncrona (puede usar `await`)
- `() =>`: Arrow function sin parámetros

### PASO 1: Obtener Matrículas

```javascript
const { data: matriculas, error: matriculasError } = await supabase
  .from('matriculas')
  .select('*')
  .order('fecha', { ascending: false });
```

#### Desglose Completo

**1. `await supabase`**
- `await`: Espera a que termine la consulta
- `supabase`: Cliente de la base de datos

**2. `.from('matriculas')`**
- Selecciona la tabla 'matriculas'
- Equivalente SQL: `FROM matriculas`

**3. `.select('*')`**
- Selecciona todas las columnas
- `'*'`: Asterisco significa "todo"
- Equivalente SQL: `SELECT *`

**4. `.order('fecha', { ascending: false })`**
- Ordena por la columna 'fecha'
- `ascending: false`: Orden descendente (más recientes primero)
- Equivalente SQL: `ORDER BY fecha DESC`

**5. Desestructuración**
```javascript
const { data: matriculas, error: matriculasError } = ...
```
- Supabase retorna un objeto: `{ data, error }`
- `data: matriculas`: Renombra `data` a `matriculas`
- `error: matriculasError`: Renombra `error` a `matriculasError`

#### Resultado

```javascript
// Si hay éxito
matriculas = [
  { id: 1, cod_matricula: 'MAT-001', id_predio: 5, estado: 'Activa', fecha: '2025-01-15' },
  { id: 2, cod_matricula: 'MAT-002', id_predio: 8, estado: 'Suspendida', fecha: '2025-01-10' },
  { id: 3, cod_matricula: 'MAT-003', id_predio: 12, estado: 'Activa', fecha: '2025-01-05' }
]
matriculasError = null

// Si hay error
matriculas = null
matriculasError = { message: 'Error de conexión', ... }
```

#### Validación de Error

```javascript
if (matriculasError) throw matriculasError;
```

**¿Qué hace?**
- Si hay error, lanzarlo
- `throw`: Lanza el error al `catch`
- Detiene la ejecución de la función

**¿Por qué?**
- No tiene sentido continuar si falló la consulta principal
- El `catch` manejará el error

---

### PASO 2: Obtener Datos Relacionados

```javascript
const { data: predios } = await supabase.from('predios').select('*');
const { data: usuarios } = await supabase.from('usuarios').select('*');
```

#### ¿Por qué obtener predios y usuarios?

**Problema**: Las matrículas solo tienen `id_predio`, pero necesitamos:
- Dirección del predio
- Nombre del propietario
- Tipo de predio

**Solución**: Obtener todas las tablas relacionadas y combinarlas manualmente.

#### Consultas Paralelas

```javascript
// ✅ BUENO: Consultas en paralelo (rápido)
const { data: predios } = await supabase.from('predios').select('*');
const { data: usuarios } = await supabase.from('usuarios').select('*');

// ❌ MALO: Consultas secuenciales (lento)
for (let matricula of matriculas) {
  const predio = await supabase.from('predios').eq('id', matricula.id_predio);
  const usuario = await supabase.from('usuarios').eq('cc', predio.propietario_cc);
}
```

**Diferencia de rendimiento**:
- Paralelo: 2 consultas (rápido)
- Secuencial: 100 matrículas × 2 consultas = 200 consultas (muy lento)

#### Resultado

```javascript
predios = [
  { id: 5, direccion: 'Calle 10 #20-30', propietario_cc: '123456', tipo: 'Residencial' },
  { id: 8, direccion: 'Carrera 5 #10-15', propietario_cc: '789012', tipo: 'Comercial' },
  { id: 12, direccion: 'Avenida 1 #5-10', propietario_cc: '123456', tipo: 'Residencial' }
]

usuarios = [
  { cc: '123456', nombre: 'Juan', apellido: 'Pérez', telefono: '3001234567' },
  { cc: '789012', nombre: 'María', apellido: 'García', telefono: '3009876543' }
]
```

---

### PASO 3: Crear Maps para Búsqueda Rápida

```javascript
const prediosMap = new Map(predios?.map(p => [p.id, p]) || []);
const usuariosMap = new Map(usuarios?.map(u => [u.cc, u]) || []);
```

#### ¿Qué es un Map?

**Map** es una estructura de datos que almacena pares clave-valor.

**Ventaja**: Búsqueda O(1) (instantánea) vs Array O(n) (lineal)

#### Construcción del Map

**Paso 1**: `predios?.map(p => [p.id, p])`

```javascript
// predios
[
  { id: 5, direccion: 'Calle 10', ... },
  { id: 8, direccion: 'Carrera 5', ... },
  { id: 12, direccion: 'Avenida 1', ... }
]

// .map(p => [p.id, p])
[
  [5, { id: 5, direccion: 'Calle 10', ... }],
  [8, { id: 8, direccion: 'Carrera 5', ... }],
  [12, { id: 12, direccion: 'Avenida 1', ... }]
]
```

**Paso 2**: `new Map(...)`

```javascript
Map {
  5 => { id: 5, direccion: 'Calle 10', ... },
  8 => { id: 8, direccion: 'Carrera 5', ... },
  12 => { id: 12, direccion: 'Avenida 1', ... }
}
```

**Paso 3**: `|| []`

```javascript
predios?.map(...) || []
```
- `?.`: Optional chaining - si predios es null, retorna undefined
- `|| []`: Si es undefined, usar array vacío
- Evita error si la consulta falla

#### ¿Cómo se usa el Map?

```javascript
// Buscar predio por ID
const predio = prediosMap.get(5);
// Resultado: { id: 5, direccion: 'Calle 10', ... }

// Buscar usuario por cédula
const usuario = usuariosMap.get('123456');
// Resultado: { cc: '123456', nombre: 'Juan', ... }
```

#### Comparación: Map vs Array

**Con Array (lento)**:
```javascript
// O(n) - Recorre todo el array
const predio = predios.find(p => p.id === 5);

// Con 1000 predios y 100 matrículas:
// 100 × 1000 = 100,000 comparaciones
```

**Con Map (rápido)**:
```javascript
// O(1) - Acceso directo
const predio = prediosMap.get(5);

// Con 1000 predios y 100 matrículas:
// 100 accesos directos = 100 operaciones
```

**Diferencia**: 1000x más rápido con Map

---

### PASO 4: Enriquecer Matrículas

```javascript
const matriculasEnriquecidas = matriculas?.map(matricula => {
```

**¿Qué es enriquecer?**
Agregar información de tablas relacionadas a cada matrícula.

#### Obtener Predio

```javascript
const predio = prediosMap.get(matricula.id_predio);
```

**Ejemplo**:
```javascript
matricula = { id: 1, cod_matricula: 'MAT-001', id_predio: 5, ... }

prediosMap.get(5)
// Resultado: { id: 5, direccion: 'Calle 10', propietario_cc: '123456', ... }
```

#### Obtener Usuario

```javascript
const usuario = predio ? usuariosMap.get(predio.propietario_cc) : null;
```

**Desglose**:
- `predio ?`: Si predio existe
- `usuariosMap.get(predio.propietario_cc)`: Buscar usuario por cédula
- `: null`: Si predio no existe, usuario es null

**Ejemplo**:
```javascript
predio = { id: 5, propietario_cc: '123456', ... }

usuariosMap.get('123456')
// Resultado: { cc: '123456', nombre: 'Juan', apellido: 'Pérez', ... }
```

**Cadena completa**:
```
matricula.id_predio = 5
    ↓
prediosMap.get(5) = { propietario_cc: '123456', ... }
    ↓
usuariosMap.get('123456') = { nombre: 'Juan', apellido: 'Pérez', ... }
```

#### Crear Objeto Enriquecido

```javascript
return {
  ...matricula,
  direccion: predio?.direccion || '',
  propietario_cc: predio?.propietario_cc || '',
  propietario_nombre: usuario ? `${usuario.nombre} ${usuario.apellido}` : '',
  tipo_predio: predio?.tipo || '',
  predio,
  usuario
};
```

**Desglose línea por línea**:

**1. `...matricula`**
- Spread operator: Copia todas las propiedades de matricula
- Resultado: `{ id: 1, cod_matricula: 'MAT-001', id_predio: 5, ... }`

**2. `direccion: predio?.direccion || ''`**
- `predio?.direccion`: Acceso seguro (no error si predio es null)
- `|| ''`: Si es null/undefined, usar string vacío
- Resultado: `'Calle 10 #20-30'` o `''`

**3. `propietario_cc: predio?.propietario_cc || ''`**
- Cédula del propietario del predio
- Resultado: `'123456'` o `''`

**4. `propietario_nombre: usuario ? ... : ''`**
- Si usuario existe: Combinar nombre y apellido
- Si no existe: String vacío
- Template literal: `` `${usuario.nombre} ${usuario.apellido}` ``
- Resultado: `'Juan Pérez'` o `''`

**5. `tipo_predio: predio?.tipo || ''`**
- Tipo del predio (Residencial, Comercial, Industrial)
- Resultado: `'Residencial'` o `''`

**6. `predio` y `usuario`**
- Objetos completos para acceso a más datos si se necesita
- Útil si necesitas otros campos más adelante

#### Resultado Final

```javascript
// Matrícula original
{
  id: 1,
  cod_matricula: 'MAT-001',
  id_predio: 5,
  estado: 'Activa',
  fecha: '2025-01-15'
}

// Matrícula enriquecida
{
  id: 1,
  cod_matricula: 'MAT-001',
  id_predio: 5,
  estado: 'Activa',
  fecha: '2025-01-15',
  // ↓ CAMPOS NUEVOS ↓
  direccion: 'Calle 10 #20-30',
  propietario_cc: '123456',
  propietario_nombre: 'Juan Pérez',
  tipo_predio: 'Residencial',
  predio: { id: 5, direccion: 'Calle 10 #20-30', ... },
  usuario: { cc: '123456', nombre: 'Juan', apellido: 'Pérez', ... }
}
```

#### Fallback Final

```javascript
}) || [];
```

- Si `matriculas` es null: Retorna array vacío
- Evita error al hacer `.map()` en null

---

### Manejo de Errores

```javascript
} catch (error) {
  console.error('Error al obtener matrículas:', error);
  throw error;
}
```

**¿Qué hace?**
1. `console.error()`: Registra el error en la consola (para debugging)
2. `throw error`: Re-lanza el error para que el componente lo maneje

**¿Por qué re-lanzar?**
- El componente necesita saber que hubo un error
- Puede mostrar mensaje al usuario
- Puede intentar de nuevo

---

## 🔎 FUNCIÓN getMatriculaById

### Propósito

Buscar UNA matrícula específica por su ID.

### Código Completo

```javascript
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
```

### Análisis Detallado

#### Parámetro

```javascript
async (id) => {
```
- `id`: ID de la matrícula a buscar
- Ejemplo: `getMatriculaById(1)`

#### Consulta

```javascript
.from('matriculas')
.select('*')
.eq('id', id)
.single();
```

**`.eq('id', id)`**:
- `eq`: Equals (igual a)
- Primera `id`: Nombre de la columna
- Segunda `id`: Valor del parámetro
- Equivalente SQL: `WHERE id = 1`

**`.single()`**:
- Retorna UN objeto (no array)
- Si no encuentra: retorna null
- Si encuentra múltiples: error

**Diferencia**:
```javascript
// Sin .single()
data = [{ id: 1, cod_matricula: 'MAT-001', ... }]

// Con .single()
data = { id: 1, cod_matricula: 'MAT-001', ... }
```

### Ejemplo de Uso

```javascript
// Buscar matrícula con ID 1
const matricula = await getMatriculaById(1);

// Resultado
{
  id: 1,
  cod_matricula: 'MAT-001',
  id_predio: 5,
  estado: 'Activa',
  fecha: '2025-01-15'
}
```

### Caso de Uso

**Escenario**: Ver detalles de una matrícula específica

```javascript
// Usuario hace clic en una matrícula en la tabla
onClick={() => {
  const matricula = await getMatriculaById(1);
  mostrarDetalles(matricula);
}}
```

---

## 🔍 FUNCIÓN getMatriculaByCodigo

### Propósito

Buscar una matrícula por su código único (ej: 'MAT-001').

### ¿Por qué esta función?

**Diferencia con getMatriculaById**:
- `getMatriculaById(1)`: Busca por ID interno (número)
- `getMatriculaByCodigo('MAT-001')`: Busca por código legible (string)

**Uso común**:
- Generar facturas: "Crear factura para matrícula MAT-001"
- Crear solicitudes: "Solicitud para matrícula MAT-002"
- Búsqueda por usuario: Usuario ingresa 'MAT-001'

### Código Completo

```javascript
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
```

### Diferencia Clave

```javascript
.eq('cod_matricula', codMatricula)
```
- Busca por la columna `cod_matricula`
- No por `id`

### Ejemplo de Uso

```javascript
// Buscar matrícula con código 'MAT-001'
const matricula = await getMatriculaByCodigo('MAT-001');

// Resultado
{
  id: 1,
  cod_matricula: 'MAT-001',
  id_predio: 5,
  estado: 'Activa',
  fecha: '2025-01-15'
}
```

### Caso de Uso Real

**Escenario**: Generar factura para una matrícula

```javascript
async function generarFactura(codigoMatricula) {
  // 1. Buscar matrícula
  const matricula = await getMatriculaByCodigo(codigoMatricula);
  
  // 2. Validar que existe
  if (!matricula) {
    throw new Error('Matrícula no encontrada');
  }
  
  // 3. Validar que está activa
  if (matricula.estado !== 'Activa') {
    throw new Error('Matrícula no está activa');
  }
  
  // 4. Crear factura
  const factura = await createFactura({
    cod_matricula: matricula.cod_matricula,
    valor: 50000,
    fecha_creacion: new Date(),
    estado: 'Pendiente'
  });
  
  return factura;
}
```

---

Continúo en el siguiente mensaje con las funciones de creación, actualización y eliminación...
