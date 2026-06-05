package com.tcc.visitor.infrastructure.adapter.outbound.persistence.entity;

import com.tcc.visitor.domain.model.Visitor;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "visitors")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class VisitorJpaEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String fullName;

    @Column(nullable = false)
    private String documentNumber;

    private String phoneNumber;
    private String reason;
    private String targetArea;
    private LocalDateTime entryTime;
    private LocalDateTime exitTime;
    private String status;

    public static VisitorJpaEntity fromDomain(Visitor visitor) {
        if (visitor == null) return null;
        return VisitorJpaEntity.builder()
                .id(visitor.getId())
                .fullName(visitor.getFullName())
                .documentNumber(visitor.getDocumentNumber())
                .phoneNumber(visitor.getPhoneNumber())
                .reason(visitor.getReason())
                .targetArea(visitor.getTargetArea())
                .entryTime(visitor.getEntryTime())
                .exitTime(visitor.getExitTime())
                .status(visitor.getStatus())
                .build();
    }

    public Visitor toDomain() {
        return Visitor.builder()
                .id(this.id)
                .fullName(this.fullName)
                .documentNumber(this.documentNumber)
                .phoneNumber(this.phoneNumber)
                .reason(this.reason)
                .targetArea(this.targetArea)
                .entryTime(this.entryTime)
                .exitTime(this.exitTime)
                .status(this.status)
                .build();
    }
}
