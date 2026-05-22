package com.infosys.cloud.auth.config;

import com.infosys.framework.config.InfosysConstants;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.security.web.authentication.LoginUrlAuthenticationEntryPoint;

@Configuration
@Profile(InfosysConstants.SPRING_PROFILE_PRODUCTION)
public class LoginUrlAuthenticationEntryPointConfiguration {

    @Bean
    public LoginUrlAuthenticationEntryPoint loginUrlAuthenticationEntryPoint() {
        LoginUrlAuthenticationEntryPoint entryPoint = new LoginUrlAuthenticationEntryPoint("/login");
        entryPoint.setForceHttps(true);
        return entryPoint;
    }
}
