package com.infosys.cloud.file.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.Order;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
public class FileServiceSecurityConfiguration {

    @Bean
    @Order(1)
    public SecurityFilterChain fileServiceSecurityFilterChain(HttpSecurity http) throws Exception {
        return http
            .securityMatcher("/api/download/**","/api/file/download/**")
            .authorizeHttpRequests(authorizeRequests -> authorizeRequests.anyRequest().permitAll())
            .build();
    }
}
