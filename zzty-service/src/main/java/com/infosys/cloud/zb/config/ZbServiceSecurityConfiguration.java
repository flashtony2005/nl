package com.infosys.cloud.zb.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
public class ZbServiceSecurityConfiguration {

    @Bean
    @Order(1)
    public SecurityFilterChain systemServiceSecurityFilterChain(HttpSecurity http) throws Exception {
        return http
            .csrf()
            .ignoringRequestMatchers("/api/web/**")
            .and()
            .securityMatcher("/api/web/**")
            .authorizeHttpRequests(authorizeRequests -> authorizeRequests.anyRequest().permitAll())
            .build();
    }
}
