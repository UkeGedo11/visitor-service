package com.tcc.visitor.domain.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardStats {
    private long totalToday;
    private long activeCount;
    private long completedToday;
    private Map<String, Long> visitsByArea;
}
