package com.tcc.visitor.domain.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Visitor {
    private Long id;
    private String fullName;
    private String documentNumber;
    private String phoneNumber;
    private String reason;
    private String targetArea;
    private LocalDateTime entryTime;
    private LocalDateTime exitTime;
    private String status; // "ACTIVO" o "COMPLETADO"

    public void registerExit() {
        this.exitTime = LocalDateTime.now();
        this.status = "COMPLETADO";
    }

    public void startVisit() {
        if (this.entryTime == null) {
            this.entryTime = LocalDateTime.now();
        }
        this.status = "ACTIVO";
    }
}
