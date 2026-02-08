# API de Tareas

## Descripción
Esta API REST fue desarrollada con Node.js y Express.js. Permite el registro y autenticación de usuarios mediante JWT y la gestión de tareas usando operaciones CRUD.



## Tecnologías utilizadas
- Node.js
- Express.js
- JSON Web Token (JWT)
- bcryptjs
- fs (promises)
- Thunder Client (pruebas)

## Instalación
1. Clonar el repositorio
2. Ejecutar `npm install`
3. Ejecutar `node server.js`

## Autenticación
La API utiliza autenticación basada en tokens JWT.  
Para acceder a las rutas protegidas, el cliente debe enviar el token en el header:

##


## Rutas disponibles

### POST /register
Registra un nuevo usuario.

### POST /login
Autentica un usuario y devuelve un token JWT.

### GET /tareas
Devuelve todas las tareas (ruta protegida).

### POST /tareas
Crea una nueva tarea (ruta protegida).

### PUT /tareas/:id
Actualiza una tarea existente (ruta protegida).

### DELETE /tareas/:id
Elimina una tarea (ruta protegida).

## Manejo de errores
La API incluye un middleware global para el manejo de errores, devolviendo códigos HTTP adecuados como 400, 401, 404 y 500.

## Pruebas
Las rutas fueron probadas utilizando Thunder Client, verificando la autenticación y el correcto funcionamiento de las operaciones CRUD.



 ## Explicacion Técnica: API de Gestión de Tareas

Este proyecto consiste en una **API REST** robusta construida con **Node.js** y **Express.js**. El sistema permite la gestión de usuarios y tareas, implementando seguridad mediante hashing de contraseñas y autenticación por tokens.

---

## 1. Configuración del Servidor (`server.js`)

### **Propósito y Funcionalidad**
Establece la base de la aplicación, inicializa dependencias y configura los ajustes esenciales como puertos, claves de seguridad y middlewares base.

### **Componentes Clave**

| Dependencia | Función Principal |
| :--- | :--- |
| **express** | Framework base para la creación de rutas y manejo de peticiones. |
| **body-parser** | Middleware para procesar cuerpos de solicitud en formato JSON. |
| **fs.promises** | Operaciones de sistema de archivos (Lectura/Escritura) mediante Promesas. |
| **path** | Gestión de rutas de archivos de forma multiplataforma. |
| **bcryptjs** | Algoritmo de hashing para proteger las contraseñas de los usuarios. |
| **jsonwebtoken** | Estándar para la creación de tokens de acceso seguros (JWT). |

### **Variables de Entorno y Constantes**
* **`app`**: Instancia principal de Express.
* **`PORT (3000)`**: Puerto donde el servidor escucha las peticiones.
* **`SECRET_KEY`**: Semilla de seguridad necesaria para firmar y validar los JWT.

---

## 2. Persistencia de Datos y Utilidades

La API utiliza archivos **JSON** como base de datos ligera para el almacenamiento persistente.

### **Rutas de Archivos**
* `tareas.json`: Almacena la lista global de tareas.
* `usuarios.json`: Almacena las credenciales y perfiles de usuario.

### **Funciones Auxiliares de E/S**
1.  **`leerJSON()`**: Lee el archivo correspondiente. Si el archivo no existe o está corrupto, devuelve un arreglo vacío `[]`.
2.  **`escribirJSON()`**: Serializa los datos y los guarda en el archivo con formato identado para facilitar la depuración.

---

## 3. Seguridad y Middleware

### **Middleware de Autenticación (`authMiddleware`)**
Actúa como un filtro de seguridad para las rutas protegidas.
* **Proceso**: Extrae el token del encabezado `Authorization`.
* **Validación**: Si el token es válido, inyecta la información del usuario en el objeto `req` y permite el paso con `next()`.
* **Rechazo**: Si el token es inválido o no existe, responde con un error **401 (Unauthorized)**.

---

## 4. Definición de Endpoints (Rutas)

### **Autenticación y Usuarios**
* `POST /register`: Crea un nuevo usuario. Aplica **bcrypt** para encriptar la contraseña.
* `POST /login`: Valida las credenciales y genera un **Token JWT**.

### **Gestión de Tareas (Requieren Autenticación)**
* `GET /tareas`: Retorna el listado de tareas.
* `POST /tareas`: Crea una nueva tarea.
* `PUT /tareas/:id`: Modifica una tarea existente buscando por su ID.
* `DELETE /tareas/:id`: Elimina permanentemente una tarea.

---

## 5. Flujo de Trabajo Típico

1.  **Registro**: El usuario crea su cuenta en `/register`.
2.  **Login**: El usuario se autentica en `/login` y recibe su token.
3.  **Uso**: El cliente envía el token en el header de cada petición para gestionar sus tareas.

---

## 6. Manejo de Errores Global
Se incluye un middleware al final de la cadena que captura cualquier excepción no controlada, enviando una respuesta estructurada con código **500 (Internal Server Error)** para evitar que el servidor se detenga inesperadamente.
