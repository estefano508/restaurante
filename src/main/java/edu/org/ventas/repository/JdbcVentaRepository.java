package edu.org.ventas.repository;

import edu.org.plato.service.PlatoNoEncontradoException;
import edu.org.ventas.dto.VentaDetalleRequest;
import edu.org.ventas.dto.VentaRequest;
import edu.org.ventas.model.Venta;
import edu.org.ventas.model.VentaDetalle;
import edu.org.ventas.service.ClienteVentaNoEncontradoException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.dao.DataAccessException;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.sql.PreparedStatement;
import java.sql.Statement;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

/** Persiste ventas y sus detalles dentro de una transacción JDBC. */
@Repository
public class JdbcVentaRepository implements VentaRepository {

    private final JdbcTemplate jdbc;
    private final TransactionTemplate transaction;

    public JdbcVentaRepository(JdbcTemplate jdbc, PlatformTransactionManager transactionManager) {
        this.jdbc = jdbc;
        this.transaction = new TransactionTemplate(transactionManager);
    }

    @Override
    public List<Venta> findAll() {
        try {
            List<VentaHeader> headers = jdbc.query("""
                    SELECT v.id, v.cliente_id, c.nombre_completo, v.fecha_venta, v.total
                    FROM ventas v JOIN clientes c ON c.id = v.cliente_id
                    ORDER BY v.id DESC
                    """, headerMapper());
            return headers.stream().map(this::conDetalles).toList();
        } catch (DataAccessException exception) {
            throw new VentaAccesoDatosException("No se pudieron listar las ventas", exception);
        }
    }

    @Override
    public Optional<Venta> findById(long id) {
        try {
            List<VentaHeader> headers = jdbc.query("""
                    SELECT v.id, v.cliente_id, c.nombre_completo, v.fecha_venta, v.total
                    FROM ventas v JOIN clientes c ON c.id = v.cliente_id
                    WHERE v.id = ?
                    """, headerMapper(), id);
            return headers.stream().findFirst().map(this::conDetalles);
        } catch (DataAccessException exception) {
            throw new VentaAccesoDatosException("No se pudo consultar la venta " + id, exception);
        }
    }

    @Override
    public Venta save(VentaRequest request) {
        try {
            return transaction.execute(status -> guardarEnTransaccion(request));
        } catch (ClienteVentaNoEncontradoException | PlatoNoEncontradoException exception) {
            throw exception;
        } catch (IllegalArgumentException exception) {
            throw exception;
        } catch (DataAccessException exception) {
            throw new VentaAccesoDatosException("No se pudo guardar la venta", exception);
        }
    }

    private Venta guardarEnTransaccion(VentaRequest request) {
        String nombreCliente;
        try {
            nombreCliente = jdbc.queryForObject(
                    "SELECT nombre_completo FROM clientes WHERE id = ?", String.class, request.clienteId());
        } catch (org.springframework.dao.EmptyResultDataAccessException exception) {
            throw new ClienteVentaNoEncontradoException(request.clienteId());
        }

        List<VentaDetalle> detalles = new ArrayList<>();
        BigDecimal total = BigDecimal.ZERO;
        for (VentaDetalleRequest item : request.detalles()) {
            PlatoVenta plato;
            try {
                plato = jdbc.queryForObject("""
                        SELECT id, nombre, precio, disponible
                        FROM platos WHERE id = ?
                        """, (rows, rowNumber) -> new PlatoVenta(
                        rows.getLong("id"), rows.getString("nombre"),
                        rows.getBigDecimal("precio"), rows.getBoolean("disponible")), item.platoId());
            } catch (org.springframework.dao.EmptyResultDataAccessException exception) {
                throw new PlatoNoEncontradoException(item.platoId());
            }
            if (!plato.disponible()) {
                throw new IllegalArgumentException("El plato " + plato.id() + " no está disponible");
            }
            BigDecimal subtotal = plato.precio().multiply(BigDecimal.valueOf(item.cantidad()))
                    .setScale(2, RoundingMode.HALF_UP);
            total = total.add(subtotal);
            detalles.add(new VentaDetalle(plato.id(), plato.nombre(), item.cantidad(), plato.precio(), subtotal));
        }
        total = total.setScale(2, RoundingMode.HALF_UP);

        BigDecimal totalFinal = total;
        KeyHolder keyHolder = new GeneratedKeyHolder();
        jdbc.update(connection -> {
            PreparedStatement statement = connection.prepareStatement(
                    "INSERT INTO ventas (cliente_id, total) VALUES (?, ?)", Statement.RETURN_GENERATED_KEYS);
            statement.setLong(1, request.clienteId());
            statement.setBigDecimal(2, totalFinal);
            return statement;
        }, keyHolder);
        Number generatedId = keyHolder.getKey();
        if (generatedId == null) {
            throw new IllegalStateException("La base de datos no devolvió el ID de la venta");
        }
        long ventaId = generatedId.longValue();
        for (VentaDetalle detalle : detalles) {
            jdbc.update("""
                    INSERT INTO venta_detalles
                        (venta_id, plato_id, nombre_plato, cantidad, precio_unitario, subtotal)
                    VALUES (?, ?, ?, ?, ?, ?)
                    """, ventaId, detalle.platoId(), detalle.nombrePlato(), detalle.cantidad(),
                    detalle.precioUnitario(), detalle.subtotal());
        }
        return findById(ventaId).orElseThrow(() -> new IllegalStateException("No se recuperó la venta creada"));
    }

    private Venta conDetalles(VentaHeader header) {
        List<VentaDetalle> detalles = jdbc.query("""
                SELECT plato_id, nombre_plato, cantidad, precio_unitario, subtotal
                FROM venta_detalles WHERE venta_id = ? ORDER BY id
                """, (rows, rowNumber) -> new VentaDetalle(
                rows.getLong("plato_id"), rows.getString("nombre_plato"), rows.getInt("cantidad"),
                rows.getBigDecimal("precio_unitario"), rows.getBigDecimal("subtotal")), header.id());
        return new Venta(header.id(), header.clienteId(), header.nombreCliente(),
                header.fechaVenta(), header.total(), List.copyOf(detalles));
    }

    private RowMapper<VentaHeader> headerMapper() {
        return (rows, rowNumber) -> new VentaHeader(
                rows.getLong("id"), rows.getLong("cliente_id"), rows.getString("nombre_completo"),
                rows.getObject("fecha_venta", OffsetDateTime.class), rows.getBigDecimal("total"));
    }

    private record VentaHeader(
            long id, long clienteId, String nombreCliente, OffsetDateTime fechaVenta, BigDecimal total) {
    }

    private record PlatoVenta(long id, String nombre, BigDecimal precio, boolean disponible) {
    }
}
