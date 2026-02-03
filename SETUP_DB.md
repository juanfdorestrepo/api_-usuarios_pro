# 📋 Script para crear tablas en MySQL

Ejecuta estas sentencias SQL en tu base de datos MySQL `usuarios_db`:

```sql
-- Tabla de usuarios (para la API)
CREATE TABLE usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL,
  edad INT NOT NULL
);

-- Tabla de usuarios con autenticación (para login/register)
CREATE TABLE usuarios_auth (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  edad INT NOT NULL,
  password VARCHAR(255) NOT NULL,
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## Pasos:

1. Abre MySQL en tu terminal:
   ```powershell
   mysql -u root -p
   ```

2. Selecciona la base de datos:
   ```sql
   USE usuarios_db;
   ```

3. Copia y pega el script anterior

4. Verifica que las tablas se crearon:
   ```sql
   SHOW TABLES;
   DESC usuarios;
   DESC usuarios_auth;
   ```

## Sistema de Autenticación

- **Registro**: Los usuarios se registran en `usuarios_auth` con contraseña hasheada (SHA-256)
- **Login**: Valida credenciales en `usuarios_auth`
- **Rutas protegidas**: Requieren token en localStorage

## Endpoints

### Autenticación
- `POST /api/register` - Registrar usuario
- `POST /api/login` - Iniciar sesión

### Usuarios (sin protección)
- `GET /usuarios` - Obtener todos los usuarios
- `POST /usuarios` - Crear nuevo usuario

## Flujo de la aplicación

1. Usuario accede a `http://localhost:8080`
2. Puede registrarse en `/register.html` o iniciar sesión en `/login.html`
3. Después del login, es redirigido al `/dashboard.html`
4. En el dashboard puede crear y ver usuarios
