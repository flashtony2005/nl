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
    public SecurityFilterChain zbServiceSecurityFilterChain(HttpSecurity http) throws Exception {
        return http
            .csrf()
            .disable()
            .securityMatchers(matchers ->
                matchers
                    .requestMatchers(HttpMethod.GET, "/error", "/api/web/**", "/content/images/**")
                    .requestMatchers(HttpMethod.POST, "/error", "/api/web/**")
            )
            .authorizeHttpRequests(authorizeRequests -> authorizeRequests.anyRequest().permitAll())
            .build();
    }
}
