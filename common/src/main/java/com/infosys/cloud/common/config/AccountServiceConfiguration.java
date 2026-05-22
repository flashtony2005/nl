package com.infosys.cloud.common.config;

import com.infosys.app.service.AccountService;
import com.infosys.cloud.common.bean.User;
import com.infosys.cloud.common.client.SystemClient;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.condition.ConditionalOnClass;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
@ConditionalOnClass(name = "com.infosys.app.service.AccountService")
public class AccountServiceConfiguration {

    @Bean
    public AccountService accountService(@Autowired(required = false) SystemClient systemClient) {
        return () -> {
            if (systemClient == null) {
                return new User();
            }
            return systemClient.getAccount();
        };
    }
}
