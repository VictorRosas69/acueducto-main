// ============================================
// CONFIGURACIÓN DE SUPABASE
// ============================================
// Este archivo configura la conexión con la base de datos Supabase
// Supabase es un Backend-as-a-Service (BaaS) que proporciona:
// - Base de datos PostgreSQL
// - API REST automática
// - Autenticación
// - Almacenamiento de archivos

import { createClient } from '@supabase/supabase-js';

// ============================================
// OBTENER CREDENCIALES DE VARIABLES DE ENTORNO
// ============================================
// import.meta.env es la forma de Vite de acceder a variables de entorno
// Las variables deben empezar con VITE_ para ser accesibles en el frontend
// Estas variables se definen en el archivo .env en la raíz del proyecto
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// ============================================
// VALIDACIÓN DE CREDENCIALES
// ============================================
// Verificar que las credenciales existen antes de crear el cliente
// Si faltan, mostrar mensajes de error en consola para ayudar al desarrollador
// PROPÓSITO: Evitar errores crípticos y dar instrucciones claras
if (!supabaseUrl || !supabaseAnonKey) {
  console.error('❌ Faltan las credenciales de Supabase en el archivo .env');
  console.error('📝 Asegúrate de tener:');
  console.error('   VITE_SUPABASE_URL=tu-url-aqui');
  console.error('   VITE_SUPABASE_ANON_KEY=tu-key-aqui');
}

// ============================================
// CREAR CLIENTE DE SUPABASE
// ============================================
// createClient() crea una instancia del cliente de Supabase
// Este cliente se usa en todos los servicios para hacer consultas a la BD
// PARÁMETROS:
// - supabaseUrl: URL del proyecto (ej: https://abc123.supabase.co)
// - supabaseAnonKey: Clave pública para acceso anónimo (segura para frontend)
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// ============================================
// EXPORTAR CREDENCIALES
// ============================================
// Exportar las credenciales por si algún componente las necesita
// (Aunque generalmente solo se usa el cliente 'supabase')
export { supabaseUrl, supabaseAnonKey };
