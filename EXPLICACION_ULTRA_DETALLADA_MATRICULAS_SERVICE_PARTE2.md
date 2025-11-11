# 🔍 SERVICIO DE MATRÍCULAS - PARTE 2
## CREAR, ACTUALIZAR Y ELIMINAR

---

## ➕ FUNCIÓN createMatricula

### Propósito

Registrar una NUEVA matrícula en el sistema.

### Código Completo

```javascript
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
```

### Análisis Detallado

#### Parámetro

```javascript
async (matricula) => {
```

**matricula**: Objeto con los datos de la nueva matrícula

**Ejemplo**:
```javascript
{
  cod_matricula: 'MAT-004',
  id_predio: 15,
  estado: 'Activa',
  fecha: '2025-01-20'
}
```

**Campos requeridos**:
- `cod_matricula`: Código único (debe ser único en la BD)
- `id_predio`: ID del predio (debe existir en tabla predios)
- `estado`: Estado inicial (generalmente 'Activa')
- `fecha`: Fecha de registro

**Campo NO incluido**:
- `id`: Se genera automáticamente (SERIAL en PostgreSQL)

#### Consulta de Inserción

```javascript
.from('matriculas')
.insert([matricula])
.select()
.single();
```

**`.insert([matricula])`**:
- Inserta uno o más registros
- `[matricula]`: Array con un elemento
- ¿Por qué array? Supabase permite insertar múltiples registros a la vez

**Equivalente SQL**:
```sql
INSERT INTO matriculas (cod_matricula, id_predio, estado, fecha)
VALUES ('MAT-004', 15, 'Activa', '2025-01-20');
```

**`.select()`**:
- Retorna el registro insertado
- Sin esto: Solo retorna confirmación de éxito
- Con esto: Retorna el objeto completo con el ID generado

**`.single()`**:
- Como solo insertamos 1 registro, retornar objeto (no array)

#### Resultado

```javascript
// Sin .select()
data = null

// Con .select() y .single()
data = {
  id: 4,                      // ← ID generado automáticamente
  cod_matricula: 'MAT-004',
  id_predio: 15,
  estado: 'Activa',
  fecha: '2025-01-20'
}
```

### Ejemplo de Uso Completo

```javascript
// Crear nueva matrícula
const nuevaMatricula = {
  cod_matricula: 'MAT-004',
  id_predio: 15,
  estado: 'Activa',
  fecha: '2025-01-20'
};

const matriculaCreada = await createMatricula(nuevaMatricula);

console.log(matriculaCreada);
// {
//   id: 4,
//   cod_matricula: 'MAT-004',
//   id_predio: 15,
//   estado: 'Activa',
//   fecha: '2025-01-20'
// }
```

### Validaciones Importantes

#### 1. Código Único

```javascript
// ❌ Error si el código ya existe
const matricula1 = await createMatricula({
  cod_matricula: 'MAT-001',  // Ya existe
  id_predio: 15,
  estado: 'Activa',
  fecha: '2025-01-20'
});
// Error: duplicate key value violates unique constraint
```

#### 2. Predio Debe Existir

```javascript
// ❌ Error si el predio no existe
const matricula2 = await createMatricula({
  cod_matricula: 'MAT-004',
  id_predio: 999,  // No existe
  estado: 'Activa',
  fecha: '2025-01-20'
});
// Error: foreign key constraint violation
```

### Caso de Uso Real

**Escenario**: Nuevo predio solicita el servicio de agua

```javascript
async function registrarNuevoServicio(predio) {
  try {
    // 1. Generar código de matrícula
    const ultimaMatricula = await getUltimaMatricula();
    const nuevoNumero = ultimaMatricula ? 
      parseInt(ultimaMatricula.cod_matricula.split('-')[1]) + 1 : 
      1;
    const codigoMatricula = `MAT-${String(nuevoNumero).padStart(3, '0')}`;
    
    // 2. Crear matrícula
    const matricula = await createMatricula({
      cod_matricula: codigoMatricula,
      id_predio: predio.id,
      estado: 'Activa',
      fecha: new Date().toISOString().split('T')[0]
    });
    
    // 3. Generar primera factura
    await createFactura({
      cod_matricula: matricula.cod_matricula,
      valor: 50000,
      fecha_creacion: new Date(),
      fecha_vencimiento: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
      estado: 'Pendiente'
    });
    
    return matricula;
  } catch (error) {
    console.error('Error al registrar servicio:', error);
    throw error;
  }
}
```

---

## ✏️ FUNCIÓN updateMatricula

### Propósito

Modificar los datos de una matrícula existente.

### Código Completo

```javascript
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
```

### Análisis Detallado

#### Parámetros

```javascript
async (id, matricula) => {
```

**id**: ID de la matrícula a actualizar
**matricula**: Objeto con los campos a modificar

**Ejemplo**:
```javascript
updateMatricula(1, {
  estado: 'Suspendida'
})
```

**Importante**: Solo incluir campos que quieres cambiar

```javascript
// ✅ BUENO: Solo cambiar estado
{ estado: 'Suspendida' }

// ❌ INNECESARIO: Incluir todos los campos
{
  cod_matricula: 'MAT-001',
  id_predio: 5,
  estado: 'Suspendida',
  fecha: '2025-01-15'
}
```

#### Consulta de Actualización

```javascript
.from('matriculas')
.update(matricula)
.eq('id', id)
.select()
.single();
```

**`.update(matricula)`**:
- Actualiza los campos especificados
- No toca los campos no incluidos

**`.eq('id', id)`**:
- Condición WHERE
- Solo actualiza el registro con ese ID

**Equivalente SQL**:
```sql
UPDATE matriculas
SET estado = 'Suspendida'
WHERE id = 1;
```

**`.select()` y `.single()`**:
- Retorna el registro actualizado
- Como objeto (no array)

#### Resultado

```javascript
// Antes
{
  id: 1,
  cod_matricula: 'MAT-001',
  id_predio: 5,
  estado: 'Activa',
  fecha: '2025-01-15'
}

// Después de updateMatricula(1, { estado: 'Suspendida' })
{
  id: 1,
  cod_matricula: 'MAT-001',
  id_predio: 5,
  estado: 'Suspendida',  // ← Cambió
  fecha: '2025-01-15'
}
```

### Casos de Uso Reales

#### 1. Suspender por Mora

```javascript
async function suspenderPorMora(matriculaId) {
  try {
    // Actualizar estado
    const matricula = await updateMatricula(matriculaId, {
      estado: 'Suspendida'
    });
    
    // Registrar en log
    await createLog({
      tipo: 'suspension',
      matricula_id: matriculaId,
      razon: 'Mora en pagos',
      fecha: new Date()
    });
    
    // Notificar al usuario
    await enviarNotificacion(matricula, 'Su servicio ha sido suspendido por mora');
    
    return matricula;
  } catch (error) {
    console.error('Error al suspender matrícula:', error);
    throw error;
  }
}
```

#### 2. Reactivar Después de Pago

```javascript
async function reactivarServicio(matriculaId) {
  try {
    // Verificar que no hay deuda
    const facturasPendientes = await getFacturasPendientesByMatricula(matriculaId);
    
    if (facturasPendientes.length > 0) {
      throw new Error('Aún hay facturas pendientes');
    }
    
    // Reactivar
    const matricula = await updateMatricula(matriculaId, {
      estado: 'Activa'
    });
    
    // Notificar
    await enviarNotificacion(matricula, 'Su servicio ha sido reactivado');
    
    return matricula;
  } catch (error) {
    console.error('Error al reactivar matrícula:', error);
    throw error;
  }
}
```

#### 3. Cancelar Servicio

```javascript
async function cancelarServicio(matriculaId, razon) {
  try {
    // Verificar que no hay deuda
    const facturasPendientes = await getFacturasPendientesByMatricula(matriculaId);
    
    if (facturasPendientes.length > 0) {
      throw new Error('Debe pagar todas las facturas antes de cancelar');
    }
    
    // Cancelar
    const matricula = await updateMatricula(matriculaId, {
      estado: 'Cancelada'
    });
    
    // Registrar
    await createLog({
      tipo: 'cancelacion',
      matricula_id: matriculaId,
      razon: razon,
      fecha: new Date()
    });
    
    return matricula;
  } catch (error) {
    console.error('Error al cancelar matrícula:', error);
    throw error;
  }
}
```

### Estados y Transiciones

```
┌─────────┐
│ Activa  │ ←──────────────┐
└────┬────┘                 │
     │                      │
     │ Mora                 │ Pago
     ↓                      │
┌────────────┐              │
│ Suspendida │──────────────┘
└─────┬──────┘
      │
      │ Cancelar
      ↓
┌───────────┐
│ Cancelada │ (Final)
└───────────┘
```

**Reglas**:
- Activa → Suspendida: Por mora o mantenimiento
- Suspendida → Activa: Después de pagar
- Suspendida → Cancelada: Cierre definitivo
- Cancelada: Estado final (no se puede reactivar)

---

## 🗑️ FUNCIÓN deleteMatricula

### Propósito

Eliminar una matrícula del sistema.

### Código Completo

```javascript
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
```

### Análisis Detallado

#### Parámetro

```javascript
async (id) => {
```

**id**: ID de la matrícula a eliminar

#### Consulta de Eliminación

```javascript
.from('matriculas')
.delete()
.eq('id', id);
```

**`.delete()`**:
- Elimina registros
- Sin parámetros

**`.eq('id', id)`**:
- Condición WHERE
- Solo elimina el registro con ese ID

**Equivalente SQL**:
```sql
DELETE FROM matriculas
WHERE id = 1;
```

#### Resultado

```javascript
// Si tiene éxito
error = null
return true

// Si falla
error = { message: '...', ... }
throw error
```

### ⚠️ ADVERTENCIAS IMPORTANTES

#### 1. Restricciones de Clave Foránea

```javascript
// ❌ Error si hay facturas asociadas
await deleteMatricula(1);
// Error: foreign key constraint violation
// Hay facturas con cod_matricula = 'MAT-001'
```

**¿Por qué?**
- Las facturas tienen `cod_matricula` como clave foránea
- No puedes eliminar una matrícula si tiene facturas
- Protege la integridad de los datos

#### 2. Pérdida de Datos

```javascript
// ❌ PELIGRO: Pérdida permanente de datos
await deleteMatricula(1);
// Se pierde:
// - Historial de la matrícula
// - Relación con facturas (si se eliminan en cascada)
// - Relación con solicitudes
```

### 🎯 RECOMENDACIÓN: Usar Estado en Lugar de Eliminar

```javascript
// ✅ MEJOR: Cambiar estado a 'Cancelada'
await updateMatricula(1, { estado: 'Cancelada' });

// Ventajas:
// - Mantiene historial
// - Mantiene relaciones
// - Reversible si es necesario
// - Auditoría completa
```

### Caso de Uso Válido

**Único caso válido**: Eliminar matrículas creadas por error

```javascript
async function eliminarMatriculaErronea(matriculaId) {
  try {
    // 1. Verificar que no tiene facturas
    const facturas = await getFacturasByMatricula(matriculaId);
    if (facturas.length > 0) {
      throw new Error('No se puede eliminar: tiene facturas asociadas');
    }
    
    // 2. Verificar que no tiene solicitudes
    const solicitudes = await getSolicitudesByMatricula(matriculaId);
    if (solicitudes.length > 0) {
      throw new Error('No se puede eliminar: tiene solicitudes asociadas');
    }
    
    // 3. Eliminar
    await deleteMatricula(matriculaId);
    
    return true;
  } catch (error) {
    console.error('Error al eliminar matrícula:', error);
    throw error;
  }
}
```

---

## 🎯 CASOS DE USO REALES COMPLETOS

### Caso 1: Registro de Nuevo Servicio

**Escenario**: Un nuevo predio solicita el servicio de agua

```javascript
async function registrarNuevoServicio(predioId) {
  try {
    // 1. Verificar que el predio existe
    const predio = await getPredioById(predioId);
    if (!predio) {
      throw new Error('Predio no encontrado');
    }
    
    // 2. Verificar que no tiene matrícula activa
    const matriculas = await getMatriculas();
    const matriculaExistente = matriculas.find(m => 
      m.id_predio === predioId && 
      (m.estado === 'Activa' || m.estado === 'Suspendida')
    );
    
    if (matriculaExistente) {
      throw new Error('El predio ya tiene una matrícula activa');
    }
    
    // 3. Generar código de matrícula
    const ultimaMatricula = matriculas[0]; // Ya ordenadas por fecha desc
    const ultimoNumero = ultimaMatricula ? 
      parseInt(ultimaMatricula.cod_matricula.split('-')[1]) : 
      0;
    const nuevoNumero = ultimoNumero + 1;
    const codigoMatricula = `MAT-${String(nuevoNumero).padStart(3, '0')}`;
    
    // 4. Crear matrícula
    const matricula = await createMatricula({
      cod_matricula: codigoMatricula,
      id_predio: predioId,
      estado: 'Activa',
      fecha: new Date().toISOString().split('T')[0]
    });
    
    // 5. Generar primera factura
    const fechaVencimiento = new Date();
    fechaVencimiento.setDate(fechaVencimiento.getDate() + 15);
    
    await createFactura({
      cod_matricula: matricula.cod_matricula,
      valor: 50000,
      fecha_creacion: new Date().toISOString().split('T')[0],
      fecha_vencimiento: fechaVencimiento.toISOString().split('T')[0],
      estado: 'Pendiente'
    });
    
    // 6. Notificar al propietario
    const usuario = await getUsuarioByCc(predio.propietario_cc);
    await enviarNotificacion(usuario, {
      tipo: 'nuevo_servicio',
      mensaje: `Su servicio de agua ha sido activado. Matrícula: ${codigoMatricula}`,
      matricula: matricula
    });
    
    return matricula;
  } catch (error) {
    console.error('Error al registrar nuevo servicio:', error);
    throw error;
  }
}
```

### Caso 2: Proceso de Suspensión por Mora

**Escenario**: Suspender servicio por facturas vencidas

```javascript
async function procesarSuspensionPorMora() {
  try {
    // 1. Obtener todas las matrículas activas
    const matriculas = await getMatriculas();
    const matriculasActivas = matriculas.filter(m => m.estado === 'Activa');
    
    // 2. Para cada matrícula, verificar facturas vencidas
    const suspensiones = [];
    
    for (const matricula of matriculasActivas) {
      // Obtener facturas de la matrícula
      const facturas = await getFacturasByMatricula(matricula.cod_matricula);
      
      // Contar facturas vencidas
      const facturasVencidas = facturas.filter(f => 
        f.estado === 'Vencida' || 
        (f.estado === 'Pendiente' && new Date(f.fecha_vencimiento) < new Date())
      );
      
      // Si tiene 2 o más facturas vencidas, suspender
      if (facturasVencidas.length >= 2) {
        // Suspender matrícula
        await updateMatricula(matricula.id, {
          estado: 'Suspendida'
        });
        
        // Registrar suspensión
        await createLog({
          tipo: 'suspension_automatica',
          matricula_id: matricula.id,
          razon: `${facturasVencidas.length} facturas vencidas`,
          fecha: new Date()
        });
        
        // Notificar
        if (matricula.usuario) {
          await enviarNotificacion(matricula.usuario, {
            tipo: 'suspension',
            mensaje: `Su servicio ha sido suspendido por mora. Facturas vencidas: ${facturasVencidas.length}`,
            facturas: facturasVencidas
          });
        }
        
        suspensiones.push({
          matricula: matricula.cod_matricula,
          facturas_vencidas: facturasVencidas.length
        });
      }
    }
    
    return {
      total_procesadas: matriculasActivas.length,
      suspensiones: suspensiones.length,
      detalles: suspensiones
    };
  } catch (error) {
    console.error('Error al procesar suspensiones:', error);
    throw error;
  }
}
```

### Caso 3: Reporte de Matrículas

**Escenario**: Generar reporte del estado de todas las matrículas

```javascript
async function generarReporteMatriculas() {
  try {
    // 1. Obtener todas las matrículas enriquecidas
    const matriculas = await getMatriculas();
    
    // 2. Agrupar por estado
    const porEstado = {
      activas: matriculas.filter(m => m.estado === 'Activa'),
      suspendidas: matriculas.filter(m => m.estado === 'Suspendida'),
      canceladas: matriculas.filter(m => m.estado === 'Cancelada')
    };
    
    // 3. Calcular estadísticas
    const estadisticas = {
      total: matriculas.length,
      activas: porEstado.activas.length,
      suspendidas: porEstado.suspendidas.length,
      canceladas: porEstado.canceladas.length,
      porcentaje_activas: (porEstado.activas.length / matriculas.length * 100).toFixed(2),
      porcentaje_suspendidas: (porEstado.suspendidas.length / matriculas.length * 100).toFixed(2)
    };
    
    // 4. Obtener facturas pendientes por matrícula
    const matriculasConDeuda = [];
    
    for (const matricula of porEstado.activas) {
      const facturas = await getFacturasByMatricula(matricula.cod_matricula);
      const facturasPendientes = facturas.filter(f => 
        f.estado === 'Pendiente' || f.estado === 'Vencida'
      );
      
      if (facturasPendientes.length > 0) {
        const deudaTotal = facturasPendientes.reduce((sum, f) => 
          sum + parseFloat(f.valor_total || f.valor), 0
        );
        
        matriculasConDeuda.push({
          codigo: matricula.cod_matricula,
          propietario: matricula.propietario_nombre,
          direccion: matricula.direccion,
          facturas_pendientes: facturasPendientes.length,
          deuda_total: deudaTotal
        });
      }
    }
    
    // 5. Ordenar por deuda
    matriculasConDeuda.sort((a, b) => b.deuda_total - a.deuda_total);
    
    return {
      fecha_reporte: new Date().toISOString(),
      estadisticas,
      por_estado: {
        activas: porEstado.activas.length,
        suspendidas: porEstado.suspendidas.length,
        canceladas: porEstado.canceladas.length
      },
      matriculas_con_deuda: matriculasConDeuda,
      deuda_total_sistema: matriculasConDeuda.reduce((sum, m) => sum + m.deuda_total, 0)
    };
  } catch (error) {
    console.error('Error al generar reporte:', error);
    throw error;
  }
}
```

---

## 📊 RESUMEN COMPLETO

### Funciones Disponibles

| Función | Propósito | Parámetros | Retorna |
|---------|-----------|------------|---------|
| `getMatriculas()` | Obtener todas con enriquecimiento | Ninguno | Array de matrículas |
| `getMatriculaById(id)` | Buscar por ID | id (number) | Objeto matrícula |
| `getMatriculaByCodigo(cod)` | Buscar por código | cod (string) | Objeto matrícula |
| `createMatricula(data)` | Crear nueva | data (object) | Matrícula creada |
| `updateMatricula(id, data)` | Actualizar | id, data | Matrícula actualizada |
| `deleteMatricula(id)` | Eliminar | id (number) | true |

### Conceptos Clave

1. **Matrícula**: Registro oficial del servicio de agua
2. **Enriquecimiento**: Combinar datos de múltiples tablas
3. **Maps**: Búsqueda O(1) para optimización
4. **Estados**: Activa, Suspendida, Cancelada
5. **Relaciones**: Usuario → Predio → Matrícula → Factura/Solicitud

### Mejores Prácticas

✅ **Hacer**:
- Usar `getMatriculas()` para listar con información completa
- Usar `getMatriculaByCodigo()` para buscar por código legible
- Cambiar estado a 'Cancelada' en lugar de eliminar
- Validar que el predio existe antes de crear matrícula
- Verificar facturas pendientes antes de cancelar

❌ **Evitar**:
- Eliminar matrículas con facturas asociadas
- Crear matrículas con códigos duplicados
- Actualizar sin validar el estado actual
- Hacer consultas individuales en loops (usar Maps)

---

¡Ahora tienes una comprensión COMPLETA y DETALLADA del servicio de matrículas! 🎓
