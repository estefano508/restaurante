package edu.org;

import jakarta.servlet.RequestDispatcher;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.boot.web.servlet.error.ErrorController;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.LinkedHashMap;
import java.util.Map;

/** Provides JSON metadata and JSON error responses for the backend service. */
@RestController
public class BackendInfoController implements ErrorController {

    @GetMapping("/")
    public Map<String, Object> information() {
        return Map.of(
                "servicio", "Sazón REST API",
                "estado", "activo",
                "api", Map.of(
                        "autenticacion", "/api/v1/auth",
                        "platos", "/api/platos",
                        "clientes", "/api/v1/clientes",
                        "ventas", "/api/v1/ventas",
                        "soap", "/ws/clientes.wsdl"
                )
        );
    }

    @RequestMapping("/error")
    public ResponseEntity<Map<String, Object>> error(HttpServletRequest request) {
        Object statusAttribute = request.getAttribute(RequestDispatcher.ERROR_STATUS_CODE);
        int statusCode = statusAttribute instanceof Number number ? number.intValue() : 500;
        HttpStatus status = HttpStatus.resolve(statusCode);
        if (status == null || statusCode < 400) {
            statusCode = HttpStatus.INTERNAL_SERVER_ERROR.value();
            status = HttpStatus.INTERNAL_SERVER_ERROR;
        }

        Map<String, Object> body = new LinkedHashMap<>();
        body.put("status", statusCode);
        body.put("error", status.getReasonPhrase());
        body.put("path", request.getAttribute(RequestDispatcher.ERROR_REQUEST_URI));
        return ResponseEntity.status(statusCode).body(body);
    }
}
