# Restaurante

Aplicación para restaurante con una interfaz React/Vite independiente, API REST/SOAP en Spring Boot y persistencia PostgreSQL.

## Preparar PostgreSQL

Desde la raíz del proyecto, ejecutar como administrador de PostgreSQL:

```powershell
& "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -f "db\setup.sql"
```

El script crea la base `restaurante` y el usuario de base de datos `chef` con clave `Admin1234`. También transfiere a `chef` la propiedad de las tablas existentes del restaurante para que la aplicación pueda aplicar las actualizaciones de esquema. Si ya ejecutaste una versión anterior, vuelve a ejecutar este comando como administrador de PostgreSQL; no elimina los datos. Estos son también los valores predeterminados de conexión de la aplicación. Al iniciar, `schema.sql` crea las tablas y se registra la cuenta de aplicación `chef` con el rol `CHEF` y la misma clave. El formulario público crea cuentas de rol `MESERO`.

La conexión se puede cambiar con las variables de entorno `RESTAURANTE_DB_URL`, `RESTAURANTE_DB_USER` y `RESTAURANTE_DB_PASSWORD`.

## Ejecutar

Con Java 21 o superior y PostgreSQL disponibles, iniciar el backend en una terminal:

```powershell
mvn spring-boot:run
```

En otra terminal, iniciar la interfaz:

```powershell
cd frontend
npm install
npm run dev
```

Abrir `http://localhost:5173`. Vite entrega la aplicación web y reenvía `/api` y `/ws` al backend en `http://localhost:8080`. El puerto 8080 no entrega páginas web: la raíz y los endpoints REST responden JSON, y el endpoint SOAP/WSDL se conserva para las pruebas de integración. La sesión de autenticación se conserva mediante el proxy de Vite.

## Clientes, ventas y SOAP

El módulo de clientes está disponible en la interfaz web y solo lo puede abrir el rol `CHEF`. Desde allí se puede subir un CSV UTF-8 con las columnas `cedula,nombre_completo,correo` (también se aceptan `nombre` y `email`). Las columnas adicionales se ignoran; las filas con cédula ecuatoriana inválida, correo inválido o datos duplicados no se guardan y se informan en el resultado. La importación se procesa como una tarea consultable; la interfaz muestra sus etapas, porcentaje de filas, errores y tiempo transcurrido. El límite de carga es 100 MB.

La API REST de clientes (`/api/v1/clientes`) ofrece consulta, creación, actualización, eliminación e importación multipart en `/api/v1/clientes/importaciones` con el campo `archivo`. El rol `CHEF` es requerido. La API de ventas (`/api/v1/ventas`) registra y consulta ventas; una venta requiere `clienteId` y una lista `detalles` con `platoId` y `cantidad`. El servidor calcula los precios y totales con el menú vigente. Las ventas son inmutables y solo se registran con platos disponibles.

El WSDL SOAP de clientes está en `/ws/clientes.wsdl`, con las operaciones `registrarCliente`, `obtenerCliente` y `listarClientes` en el namespace `http://org.edu/clientes/soap`. SOAP también requiere una sesión autenticada con rol `CHEF`; desde el módulo de clientes, **Verificar SOAP** consulta el servicio y muestra cuántos clientes devolvió, incluidos los importados por CSV.
