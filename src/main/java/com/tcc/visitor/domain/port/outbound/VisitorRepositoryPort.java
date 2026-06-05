package com.tcc.visitor.domain.port.outbound;

import com.tcc.visitor.domain.model.Visitor;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface VisitorRepositoryPort {
    Visitor save(Visitor visitor);
    void deleteById(Long id);
    Optional<Visitor> findById(Long id);
    List<Visitor> findAll();
    List<Visitor> findByEntryTimeAfter(LocalDateTime dateTime);
}
