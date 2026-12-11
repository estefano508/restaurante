package edu.org.usuario.service;

import edu.org.usuario.model.Usuario;
import edu.org.usuario.repository.UsuarioRepository;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/** Crea la cuenta inicial del chef si aún no existe. */
@Component
public class ChefAccountInitializer implements ApplicationRunner {

    private final UsuarioRepository repository;
    private final PasswordEncoder passwordEncoder;

    public ChefAccountInitializer(UsuarioRepository repository, PasswordEncoder passwordEncoder) {
        this.repository = repository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(ApplicationArguments arguments) {
        if (repository.findByUsername("chef").isEmpty()) {
            repository.save(new Usuario("chef", passwordEncoder.encode("Admin1234"),
                    "Chef principal", "CHEF", "chef@restaurante.local", null));
        }
    }
}
