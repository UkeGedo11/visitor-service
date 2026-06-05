package com.tcc.visitor.infrastructure.adapter.inbound.rest;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    @PostMapping("/login")
    public ResponseEntity<Map<String, String>> login(@RequestBody LoginRequest request) {
        Map<String, String> response = new HashMap<>();
        
        if ("admin".equals(request.getUsername()) && "admin".equals(request.getPassword())) {
            response.put("status", "success");
            response.put("token", "santa-maria-session-token-xyz789");
            response.put("role", "Recepción / Control");
            return ResponseEntity.ok(response);
        }
        
        response.put("status", "error");
        response.put("message", "Credenciales incorrectas. Verifique usuario y contraseña.");
        return new ResponseEntity<>(response, HttpStatus.UNAUTHORIZED);
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class LoginRequest {
        private String username;
        private String password;
    }
}
