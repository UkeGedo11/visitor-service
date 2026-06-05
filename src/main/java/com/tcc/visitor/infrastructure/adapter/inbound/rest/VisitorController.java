package com.tcc.visitor.infrastructure.adapter.inbound.rest;

import com.tcc.visitor.domain.model.DashboardStats;
import com.tcc.visitor.domain.model.Visitor;
import com.tcc.visitor.domain.port.inbound.VisitorUseCase;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/visitors")
@CrossOrigin(origins = "*")
public class VisitorController {

    private final VisitorUseCase visitorUseCase;

    public VisitorController(VisitorUseCase visitorUseCase) {
        this.visitorUseCase = visitorUseCase;
    }

    @PostMapping
    public ResponseEntity<Visitor> registerVisitor(@RequestBody Visitor visitor) {
        Visitor registered = visitorUseCase.registerVisitor(visitor);
        return new ResponseEntity<>(registered, HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Visitor> updateVisitor(@PathVariable Long id, @RequestBody Visitor visitor) {
        Visitor updated = visitorUseCase.updateVisitor(id, visitor);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteVisitor(@PathVariable Long id) {
        visitorUseCase.deleteVisitor(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Visitor> getVisitorById(@PathVariable Long id) {
        return visitorUseCase.getVisitorById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping
    public ResponseEntity<List<Visitor>> getAllVisitors() {
        List<Visitor> visitors = visitorUseCase.getAllVisitors();
        return ResponseEntity.ok(visitors);
    }

    @PutMapping("/{id}/checkout")
    public ResponseEntity<Visitor> checkoutVisitor(@PathVariable Long id) {
        Visitor updated = visitorUseCase.checkoutVisitor(id);
        return ResponseEntity.ok(updated);
    }

    @GetMapping("/dashboard")
    public ResponseEntity<DashboardStats> getDashboardStats() {
        DashboardStats stats = visitorUseCase.getDashboardStats();
        return ResponseEntity.ok(stats);
    }
}
