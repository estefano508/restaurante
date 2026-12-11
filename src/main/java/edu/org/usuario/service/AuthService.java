
package edu.org.usuario.service;

import edu.org.usuario.dto.RegistroRequest;
import edu.org.usuario.model.Usuario;
import edu.org.usuario.repository.UsuarioRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Optional;

/**
 * Capa de negocio: decide si unas credenciales son válidas.
 *
 * Conexión: AuthController la invoca; ella consulta a UsuarioRepository.
 * UsuarioServletConfig crea la instancia y le pasa el repositorio.
 *
 * SOLID:
 * S: solo contiene la regla de autenticación.
 * D: depende de la interfaz UsuarioRepository.
 */
@Service
public class AuthService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthService(UsuarioRepository usuarioRepository, PasswordEncoder passwordEncoder) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
    }

    /**
     * Autentica un usuario.
     * Busca el username y comprueba que la contraseña coincida.
     * Devuelve el usuario si las credenciales son correctas;
     * de lo contrario, devuelve un Optional vacío.
     */
    public Optional<Usuario> autenticar(
            String username, String password) {

        if (username == null || password == null) {
            throw new CredencialesInvalidasException(
                    "Usuario y clave son obligatorios");
        }

        Optional<Usuario> usuario = usuarioRepository.findByUsername(username.trim())
                .filter(u -> passwordEncoder.matches(password, u.getPasswordHash()));

        if (usuario.isEmpty()) {
            throw new CredencialesInvalidasException(
                    "Credenciales incorrectas");
        }

        return usuario;
    }

    public Usuario registrar(RegistroRequest datos) {
        if (datos == null) {
            throw new IllegalArgumentException("Los datos del usuario son obligatorios");
        }
        return usuarioRepository.save(new Usuario(
                datos.username().trim(),
                passwordEncoder.encode(datos.password()),
                datos.nombreCompleto().trim(),
                "MESERO",
                datos.correo().trim().toLowerCase(),
                datos.cedula().trim()
        ));
    }
}
