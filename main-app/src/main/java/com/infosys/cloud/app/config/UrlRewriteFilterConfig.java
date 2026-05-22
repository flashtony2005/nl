package com.infosys.cloud.app.config;

import static com.infosys.cloud.common.config.AuthorizeRequestsCustomizerConfiguration.systemPattern;

import jakarta.servlet.Filter;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.boot.web.servlet.FilterRegistrationBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class UrlRewriteFilterConfig {

    @Bean
    public FilterRegistrationBean<Filter> managementUrlRewriteFilter() {
        FilterRegistrationBean<Filter> filter = new FilterRegistrationBean<>();
        filter.setOrder(Integer.MIN_VALUE);
        filter.addUrlPatterns("/system/*");
        filter.addUrlPatterns("/file/*");
        filter.addUrlPatterns("/uaa/*");
        filter.addUrlPatterns("/workflow/*");
        filter.addUrlPatterns("/dev/*");
        filter.addUrlPatterns("/zb/*");
        filter.setFilter((request, response, chain) -> {
            HttpServletRequest httpRequest = (HttpServletRequest) request;
            String path = httpRequest.getRequestURI();
            path = systemPattern.matcher(path).replaceFirst("/");
            httpRequest.getRequestDispatcher(path).forward(request, response);
        });
        return filter;
    }
}
