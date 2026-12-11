package edu.org.clientes.service;

import edu.org.clientes.dto.ClienteRequest;
import edu.org.clientes.repository.ClienteDuplicadoException;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockMultipartFile;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class ClienteCsvImportServiceTest {

    private final ValidatorFactory validatorFactory = Validation.buildDefaultValidatorFactory();
    private final Validator validator = validatorFactory.getValidator();

    @AfterEach
    void cerrarValidador() {
        validatorFactory.close();
    }

    @Test
    void importaCamposNecesariosIgnoraColumnasExtraYReportaFilasInvalidas() {
        ClienteService clienteService = mock(ClienteService.class);
        ClienteCsvImportService importer = new ClienteCsvImportService(clienteService, validator);
        String csv = """
                cedula,nombre_completo,correo,telefono,notas
                0931811087,Ana Pérez,ana@example.com,0990000000,ignorar
                0931811088,José Ruiz,jose@example.com,0990000001,ignorar
                0931811087,María Luna,correo-invalido,0990000002,ignorar
                """;
        MockMultipartFile file = new MockMultipartFile(
                "archivo", "clientes.csv", "text/csv", csv.getBytes(java.nio.charset.StandardCharsets.UTF_8));

        var result = importer.importar(file);

        assertEquals(3, result.filasProcesadas());
        assertEquals(1, result.clientesImportados());
        assertEquals(2, result.filasOmitidas());
        assertEquals(3, result.problemas().get(0).fila());
        assertEquals(4, result.problemas().get(1).fila());
    }

    @Test
    void reportaDuplicadosEnLugarDeDetenerTodaLaImportacion() {
        ClienteService clienteService = mock(ClienteService.class);
        when(clienteService.crear(any(ClienteRequest.class)))
                .thenThrow(new ClienteDuplicadoException("La cédula o el correo ya están registrados"));
        ClienteCsvImportService importer = new ClienteCsvImportService(clienteService, validator);
        MockMultipartFile file = new MockMultipartFile(
                "archivo", "clientes.csv", "text/csv",
                ("cedula,nombre,correo\n0931811087,Ana Pérez,ana@example.com\n")
                        .getBytes(java.nio.charset.StandardCharsets.UTF_8));

        var result = importer.importar(file);

        assertEquals(0, result.clientesImportados());
        assertEquals(1, result.filasOmitidas());
        assertEquals("La cédula o el correo ya están registrados", result.problemas().get(0).mensaje());
    }

    @Test
    void rechazaArchivoSinColumnasObligatorias() {
        ClienteCsvImportService importer = new ClienteCsvImportService(mock(ClienteService.class), validator);
        MockMultipartFile file = new MockMultipartFile(
                "archivo", "clientes.csv", "text/csv",
                "cedula,nombre\n0931811087,Ana\n".getBytes(java.nio.charset.StandardCharsets.UTF_8));

        assertThrows(ClienteCsvInvalidoException.class, () -> importer.importar(file));
    }

    @Test
    void reportsRowProgressAndElapsedImportStages() throws Exception {
        ClienteService clienteService = mock(ClienteService.class);
        ClienteCsvImportService importer = new ClienteCsvImportService(clienteService, validator);
        Path csv = Files.createTempFile("clientes-progress-", ".csv");
        try {
            Files.writeString(csv, """
                    cedula,nombre_completo,correo,extra
                    0931811087,Ana Pérez,ana@example.com,ignore
                    0931811087,José Ruiz,jose@example.com,ignore
                    """, java.nio.charset.StandardCharsets.UTF_8);
            List<edu.org.clientes.dto.ClienteImportacionAvance> avances = new ArrayList<>();

            var result = importer.importar(csv, avances::add);

            assertEquals(2, result.filasProcesadas());
            assertEquals(2, result.clientesImportados());
            assertEquals("VALIDANDO", avances.get(0).etapa());
            assertEquals("IMPORTANDO", avances.get(1).etapa());
            assertEquals(1, avances.get(2).filasProcesadas());
            assertEquals(2, avances.get(2).filasTotales());
            assertEquals("COMPLETADO", avances.get(avances.size() - 1).etapa());
        } finally {
            Files.deleteIfExists(csv);
        }
    }
}
