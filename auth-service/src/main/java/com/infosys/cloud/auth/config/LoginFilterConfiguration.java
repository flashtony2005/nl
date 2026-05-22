package com.infosys.cloud.auth.config;

import com.infosys.cloud.auth.service.CaptchaService;
import com.infosys.framework.config.InfosysConstants;
import jakarta.servlet.*;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.Arrays;
import org.apache.commons.lang3.StringUtils;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.web.servlet.FilterRegistrationBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.env.Environment;

@Configuration
public class LoginFilterConfiguration {

    @Value("${page.login:${server.servlet.context-path:}/login}")
    public String loginPage;

    @Bean
    public FilterRegistrationBean<Filter> orderFilter(Environment env) {
        FilterRegistrationBean<Filter> filter = new FilterRegistrationBean<>();
        filter.addUrlPatterns("/login");
        filter.setFilter(new LoginFilter());
        filter.setOrder(Integer.MIN_VALUE);
        filter.setEnabled(!Arrays.asList(env.getActiveProfiles()).contains(InfosysConstants.SPRING_PROFILE_DEVELOPMENT));
        return filter;
    }

    class LoginFilter implements Filter {

        @Override
        public void doFilter(ServletRequest request, ServletResponse response, FilterChain chain) throws IOException, ServletException {
            if (request instanceof HttpServletRequest) {
                HttpServletRequest req = (HttpServletRequest) request;
                if (req.getMethod().equals("POST")) {
                    String captcha = request.getParameter("captcha");
                    if (StringUtils.isEmpty(captcha) || !CaptchaService.match(captcha, req)) {
                        response.reset();
                        ((HttpServletResponse) response).sendRedirect(loginPage + "?captcha");
                        return;
                    }
                }
            }
            chain.doFilter(request, response);
        }
    }
}
