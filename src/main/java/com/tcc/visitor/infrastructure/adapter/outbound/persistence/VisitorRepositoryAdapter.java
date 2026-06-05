package com.tcc.visitor.infrastructure.adapter.outbound.persistence;

import com.tcc.visitor.domain.model.Visitor;
import com.tcc.visitor.domain.port.outbound.VisitorRepositoryPort;
import com.tcc.visitor.infrastructure.adapter.outbound.persistence.entity.VisitorJpaEntity;
import com.tcc.visitor.infrastructure.adapter.outbound.persistence.jpa.SpringDataVisitorRepository;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Component
public class VisitorRepositoryAdapter implements VisitorRepositoryPort {

    private final SpringDataVisitorRepository springRepository;

    public VisitorRepositoryAdapter(SpringDataVisitorRepository springRepository) {
        this.springRepository = springRepository;
    }

    @Override
    public Visitor save(Visitor visitor) {
        VisitorJpaEntity jpaEntity = VisitorJpaEntity.fromDomain(visitor);
        VisitorJpaEntity saved = springRepository.save(jpaEntity);
        return saved.toDomain();
    }

    @Override
    public void deleteById(Long id) {
        springRepository.deleteById(id);
    }

    @Override
    public Optional<Visitor> findById(Long id) {
        return springRepository.findById(id).map(VisitorJpaEntity::toDomain);
    }

    @Override
    public List<Visitor> findAll() {
        return springRepository.findAll().stream()
                .map(VisitorJpaEntity::toDomain)
                .collect(Collectors.toList());
    }

    @Override
    public List<Visitor> findByEntryTimeAfter(LocalDateTime dateTime) {
        return springRepository.findByEntryTimeAfter(dateTime).stream()
                .map(VisitorJpaEntity::toDomain)
                .collect(Collectors.toList());
    }
}
