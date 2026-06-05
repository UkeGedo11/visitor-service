package com.tcc.visitor.domain.port.inbound;

import com.tcc.visitor.domain.model.DashboardStats;
import com.tcc.visitor.domain.model.Visitor;

import java.util.List;
import java.util.Optional;

public interface VisitorUseCase {
    Visitor registerVisitor(Visitor visitor);
    Visitor updateVisitor(Long id, Visitor visitor);
    void deleteVisitor(Long id);
    Optional<Visitor> getVisitorById(Long id);
    List<Visitor> getAllVisitors();
    Visitor checkoutVisitor(Long id);
    DashboardStats getDashboardStats();
}
