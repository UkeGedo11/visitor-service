package com.tcc.visitor.infrastructure.adapter.outbound.persistence.jpa;

import com.tcc.visitor.infrastructure.adapter.outbound.persistence.entity.VisitorJpaEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface SpringDataVisitorRepository extends JpaRepository<VisitorJpaEntity, Long> {
    List<VisitorJpaEntity> findByEntryTimeAfter(LocalDateTime dateTime);
}
