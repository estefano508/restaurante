-- Ejecutar como superusuario de PostgreSQL: psql -U postgres -f db/setup.sql
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'chef') THEN
        EXECUTE 'CREATE ROLE chef LOGIN PASSWORD ''Admin1234''';
    END IF;
END
$$;
ALTER ROLE chef WITH LOGIN PASSWORD 'Admin1234';

SELECT 'CREATE DATABASE restaurante OWNER chef'
WHERE NOT EXISTS (SELECT 1 FROM pg_database WHERE datname = 'restaurante')\gexec

\connect restaurante
ALTER DATABASE restaurante OWNER TO chef;
GRANT CONNECT, TEMPORARY ON DATABASE restaurante TO chef;
GRANT USAGE, CREATE ON SCHEMA public TO chef;

DO $$
DECLARE
    nombre_tabla TEXT;
BEGIN
    FOREACH nombre_tabla IN ARRAY ARRAY['platos', 'usuarios', 'clientes', 'ventas', 'venta_detalles']
    LOOP
        IF to_regclass(format('public.%I', nombre_tabla)) IS NOT NULL THEN
            EXECUTE format('ALTER TABLE public.%I OWNER TO chef', nombre_tabla);
        END IF;
    END LOOP;
END
$$;
