package com.tcc.visitor.infrastructure.config;

import com.tcc.visitor.application.service.VisitorService;
import com.tcc.visitor.domain.port.inbound.VisitorUseCase;
import com.tcc.visitor.domain.port.outbound.VisitorRepositoryPort;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class BeanConfiguration {

    @Bean
    public VisitorUseCase visitorUseCase(VisitorRepositoryPort visitorRepositoryPort) {
        return new VisitorService(visitorRepositoryPort);
    }
}
