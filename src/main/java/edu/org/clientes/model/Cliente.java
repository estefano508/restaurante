package edu.org.clientes.model;

import java.time.OffsetDateTime;

/** Representa los datos de contacto de un cliente del restaurante. */
public record Cliente(
        Long id,
        String cedula,
        String nombreCompleto,
        String correo,
        OffsetDateTime fechaRegistro
) {
}
