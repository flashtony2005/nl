package com.infosys.cloud.system.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.Order;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
public class SystemServiceSecurityConfiguration {

    @Bean
    @Order(1)
    public SecurityFilterChain systemServiceSecurityFilterChain(HttpSecurity http) throws Exception {
        return http
            .securityMatcher("/api/dictionary/get/**")
            .authorizeHttpRequests(authorizeRequests -> authorizeRequests.anyRequest().permitAll())
            .build();
    }
}
