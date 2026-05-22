package com.infosys.cloud.auth.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
public class AuthServiceSecurityConfiguration {

    @Bean
    @Order(1)
    public SecurityFilterChain AuthServiceSecurityFilterChain(HttpSecurity http) throws Exception {
        return http
            .securityMatchers(matchers ->
                matchers.requestMatchers(HttpMethod.GET, "/assets/**", "/login", "/captcha", "/public-key", "/sso/**")
            )
            .authorizeHttpRequests(authorizeRequests -> authorizeRequests.anyRequest().permitAll())
            .build();
    }
}
