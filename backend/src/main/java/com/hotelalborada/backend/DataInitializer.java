package com.hotelalborada.backend;

import com.hotelalborada.backend.model.Usuario;
import com.hotelalborada.backend.repository.UsuarioRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.Optional;

/**
 * Semilla de inicialización de usuarios base con contraseñas reales cifradas en BCrypt.
 * Garantiza coherencia entre PostgreSQL, H2 y el frontend en todos los entornos (local, Docker, Render).
 */
@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);
    private static final String LEGACY_PLACEHOLDER_HASH = "$2a$10$7v1bVq0d3sW8x9c0e1g2hO7k8m9n0p1q2r3s4t5u6v7w8x9y0z1a.";

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(UsuarioRepository usuarioRepository, PasswordEncoder passwordEncoder) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        seedUsuarioSiNoExiste("Alvaro Papamija", "alvaro@hotelalborada.com", "Admin123*", "ADMINISTRADOR");
        seedUsuarioSiNoExiste("Carolina Méndez", "recepcion@hotelalborada.com", "Recepcion123*", "RECEPCIONISTA");
        seedUsuarioSiNoExiste("Laura Gómez", "laura.gomez@ejemplo.com", "Cliente123*", "CLIENTE");
        seedUsuarioSiNoExiste("Carlos Restrepo", "carlos.restrepo@ejemplo.com", "Cliente123*", "CLIENTE");
    }

    private void seedUsuarioSiNoExiste(String nombre, String correo, String rawPassword, String rol) {
        Optional<Usuario> existente = usuarioRepository.findByCorreoIgnoreCase(correo);
        if (existente.isEmpty()) {
            Usuario u = new Usuario();
            u.setNombre(nombre);
            u.setCorreo(correo);
            u.setContrasena(passwordEncoder.encode(rawPassword));
            u.setRol(rol);
            u.setEstado(true);
            usuarioRepository.save(u);
            log.info("Usuario inicial sembrado con BCrypt: {} ({})", correo, rol);
        } else {
            Usuario u = existente.get();
            // Repara hashes de marcador antiguos creados por data.sql para que el login funcione en PostgreSQL
            if (LEGACY_PLACEHOLDER_HASH.equals(u.getContrasena())) {
                u.setContrasena(passwordEncoder.encode(rawPassword));
                u.setEstado(true);
                usuarioRepository.save(u);
                log.info("Hash BCrypt reparado automáticamente para usuario semilla: {} ({})", correo, rol);
            }
        }
    }
}

