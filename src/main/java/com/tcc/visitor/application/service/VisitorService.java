package com.tcc.visitor.application.service;

import com.tcc.visitor.domain.model.DashboardStats;
import com.tcc.visitor.domain.model.Visitor;
import com.tcc.visitor.domain.port.inbound.VisitorUseCase;
import com.tcc.visitor.domain.port.outbound.VisitorRepositoryPort;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

public class VisitorService implements VisitorUseCase {

    private final VisitorRepositoryPort repositoryPort;

    public VisitorService(VisitorRepositoryPort repositoryPort) {
        this.repositoryPort = repositoryPort;
    }

    @Override
    public Visitor registerVisitor(Visitor visitor) {
        visitor.startVisit();
        return repositoryPort.save(visitor);
    }

    @Override
    public Visitor updateVisitor(Long id, Visitor visitor) {
        Visitor existing = repositoryPort.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Visitante no encontrado con el ID: " + id));
        
        existing.setFullName(visitor.getFullName());
        existing.setDocumentNumber(visitor.getDocumentNumber());
        existing.setPhoneNumber(visitor.getPhoneNumber());
        existing.setReason(visitor.getReason());
        existing.setTargetArea(visitor.getTargetArea());
        
        return repositoryPort.save(existing);
    }

    @Override
    public void deleteVisitor(Long id) {
        repositoryPort.deleteById(id);
    }

    @Override
    public Optional<Visitor> getVisitorById(Long id) {
        return repositoryPort.findById(id);
    }

    @Override
    public List<Visitor> getAllVisitors() {
        return repositoryPort.findAll();
    }

    @Override
    public Visitor checkoutVisitor(Long id) {
        Visitor existing = repositoryPort.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Visitante no encontrado con el ID: " + id));
        existing.registerExit();
        return repositoryPort.save(existing);
    }

    @Override
    public DashboardStats getDashboardStats() {
        LocalDateTime startOfToday = LocalDate.now().atStartOfDay();
        List<Visitor> allVisitors = repositoryPort.findAll();

        long totalToday = allVisitors.stream()
                .filter(v -> v.getEntryTime() != null && v.getEntryTime().isAfter(startOfToday))
                .count();

        long activeCount = allVisitors.stream()
                .filter(v -> "ACTIVO".equalsIgnoreCase(v.getStatus()))
                .count();

        long completedToday = allVisitors.stream()
                .filter(v -> "COMPLETADO".equalsIgnoreCase(v.getStatus()) 
                        && v.getExitTime() != null && v.getExitTime().isAfter(startOfToday))
                .count();

        // Agrupación de visitas hoy por área médica para el gráfico
        Map<String, Long> visitsByArea = allVisitors.stream()
                .filter(v -> v.getEntryTime() != null && v.getEntryTime().isAfter(startOfToday))
                .collect(Collectors.groupingBy(Visitor::getTargetArea, Collectors.counting()));

        return DashboardStats.builder()
                .totalToday(totalToday)
                .activeCount(activeCount)
                .completedToday(completedToday)
                .visitsByArea(visitsByArea)
                .build();
    }
}
