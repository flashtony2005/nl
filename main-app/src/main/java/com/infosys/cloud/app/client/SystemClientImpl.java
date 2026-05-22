package com.infosys.cloud.app.client;

import com.infosys.app.security.SecurityUtils;
import com.infosys.cloud.app.mapstruct.DepartmentMapper;
import com.infosys.cloud.app.mapstruct.EnterpriseMapper;
import com.infosys.cloud.common.bean.Department;
import com.infosys.cloud.common.bean.Enterprise;
import com.infosys.cloud.common.client.SystemClient;
import com.infosys.cloud.system.web.rest.AccountResource;
import com.infosys.cloud.system.web.rest.DepartmentResource;
import com.infosys.cloud.system.web.rest.DictionaryResource;
import com.infosys.cloud.system.web.rest.EnterpriseResource;
import java.security.Principal;
import java.util.Map;
import org.mapstruct.factory.Mappers;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
public class SystemClientImpl {

    @Bean
    public SystemClient.ServiceSystemClient systemClientServiceSystemClientImpl(AccountResource accountResource) {
        return () -> SecurityUtils.getCurrentUserLogin().map(name -> accountResource.getAccount(() -> name)).orElse(null);
    }

    public static final EnterpriseMapper enterpriseMapper = Mappers.getMapper(EnterpriseMapper.class);
    public static final DepartmentMapper departmentMapper = Mappers.getMapper(DepartmentMapper.class);

    @Bean
    public SystemClient.UserSystemClient systemClientUserSystemClientImpl(
        DepartmentResource departmentResource,
        EnterpriseResource enterpriseResource,
        DictionaryResource dictionaryResource
    ) {
        return new SystemClient.UserSystemClient() {
            @Override
            public Department getDepartment(Long id) {
                return departmentMapper.toDto(departmentResource.get(id).getBody());
            }

            @Override
            public Enterprise getEnterprise(Long id) {
                return enterpriseMapper.toDto(enterpriseResource.get(id).getBody());
            }

            @Override
            public Map getDictionary(String catalogCode) {
                return dictionaryResource.get(catalogCode).getBody();
            }
        };
    }
}
