# Documentación del uso de Inteligencia Artificial

## 1. Herramientas utilizadas

- **Herramienta:** GitHub Copilot
- **Modelo:** Fusion Standard
- **Función:** Asistencia en la modificación, generación y organización del código del proyecto.

- **Herramienta:** OpenAI Codex.
- **Versión del modelo:** GPT-6.
- **Función:** Comparó el proyecto con la rúbrica de Lenguaje de Programación 2, completó el CRUD de Clientes en React y corrigió una alerta de seguridad en las dependencias del frontend.

## 2. Prompts principales

Se proporcionó a GitHub Copilot el siguiente prompt:

> Modifica los archivos de la carpeta `plato` para que coincidan con información sobre platos de un restaurante. Necesito que tenga los siguientes atributos y sus respectivos tipos:
>
> - nombre (String).
> - categoria (String).
> - tiempo_preparacion_min (Integer).
> - precio (Decimal).
> - fecha_creacion (Date).
> - disponible (Boolean).
> - id de cada plato.
>
> Modifica también los archivos de la carpeta `usuario` para que existan dos roles disponibles: chef y mesero.
>
> - El rol de chef tiene CRUD completo de los platos.
> - El rol de mesero solo puede listar, ver y editar. Las operaciones de crear y eliminar deben devolver error 403.
>
> Conecta todo a una base de datos PostgreSQL llamada `restaurante`.
>
> En la carpeta del frontend crea páginas de registro y login, y que cada rol sea dirigido a su página exclusiva protegida. Utiliza archivos JSP, forward y buenas prácticas de programación.
>
> Implementa un diseño moderno con colores relacionados con restaurantes y comida.
>
> Todo el sistema debe respetar los principios de arquitectura en capas, SOLID y MVC.

Prompts de implementación enviados a Codex:

Se autorizó completar la consulta y edición de clientes en React con un formulario compartido y validación por campo.
También se priorizó resolver la alerta que npm reportó al instalar las dependencias del formulario.

## 3. Archivos generados y modificados

La IA trabajó principalmente sobre las siguientes carpetas y componentes del proyecto:

### Carpeta plato
- `model`: modificación de la entidad Plato y sus atributos.
- `dto`: creación o modificación de objetos para transferir información de los platos.
- `mapper`: conversión entre entidades y DTO.
- `repository`: operaciones de acceso a la base de datos.
- `service`: implementación de la lógica de negocio y operaciones CRUD.
- `controller`: administración de las solicitudes relacionadas con los platos.
- `config`: configuración relacionada con los componentes del módulo.

### Carpeta usuario
- `model`: modificación de la información del usuario y sus roles.
- `dto`: transferencia de información de registro y autenticación.
- `mapper`: conversión de datos de usuarios.
- `repository`: consultas de usuarios en PostgreSQL.
- `service`: lógica de registro, autenticación y autorización.
- `controller`: administración del login, registro y permisos.
- `exception`: manejo de errores y accesos no autorizados.
- `config`: configuración de seguridad y protección de rutas.

### Frontend y configuración en la etapa inicial con Copilot
- Archivos JSP para el inicio de sesión y registro.
- Vistas exclusivas para chef y mesero.
- Vistas para listar, visualizar, crear y editar platos.
- Configuración de conexión a PostgreSQL.
- Archivos de configuración de rutas y seguridad.

### Cambios implementados por Codex

- En `frontend/src/App.jsx` incorporó las acciones **Ver** y **Editar** en el listado de clientes y trasladó los errores por campo devueltos por la API al formulario.
- En `frontend/src/ClientDialog.jsx` implementó la consulta individual y el formulario compartido para crear y editar. Usó React Hook Form y Zod para validar la cédula ecuatoriana, el nombre y el correo, mostrar mensajes por campo y deshabilitar **Guardar** mientras hubiera errores.
- En `frontend/src/App.css` incorporó los estilos de las acciones, la ficha del cliente y los mensajes de validación.
- En `frontend/package.json` y `frontend/package-lock.json` registró React Hook Form, Zod y su adaptador. Después actualizó la dependencia indirecta `cross-spawn` de 7.0.6 a 7.1.2 en el archivo de bloqueo.

## 4. Problemas detectados y corregidos

- La documentación inicial describía el uso de `postgres` como usuario de conexión. La configuración actual usa `chef` como valor predeterminado y permite cambiarlo mediante `RESTAURANTE_DB_USER`.
- Durante la instalación de dependencias, npm reportó una alerta crítica en `cross-spawn` 7.0.6, una dependencia indirecta de las herramientas de desarrollo de Vite. Por petición del estudiante, Codex identificó el paquete con `npm audit`, lo actualizó a 7.1.2 y ejecutó una nueva auditoría. El resultado fue 0 vulnerabilidades reportadas en el frontend.

## 5. Resultado obtenido

Con la asistencia de GitHub Copilot se realizó la adaptación del sistema para administrar platos de un restaurante, implementar los roles de chef y mesero, establecer permisos según el tipo de usuario y conectar la aplicación con PostgreSQL.

La implementación mantiene la separación de responsabilidades mediante arquitectura en capas y el patrón MVC, facilitando la organización, mantenimiento y ampliación del proyecto.

En la etapa con Codex, el módulo de Clientes quedó con las cinco acciones del CRUD disponibles en React. Se verificaron por API las cinco operaciones contra PostgreSQL, la persistencia del correo editado y la respuesta de validación por campo. El registro temporal se eliminó al finalizar. El frontend compiló después de la actualización de dependencias. La comprobación visual del CRUD en navegador queda pendiente.

## 6. Participación del estudiante

El estudiante pidió la comparación con la rúbrica, autorizó completar el CRUD de Clientes y priorizó corregir la alerta de npm antes de avanzar al simulador SOAP. Los cambios de código descritos en la etapa con Codex los implementó el asistente. Queda por documentar qué cambios manuales y qué partes sin IA realizó el estudiante.
