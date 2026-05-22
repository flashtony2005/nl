package com.infosys.cloud.common.client;

import com.infosys.app.config.feign.DefaultFeignServerOAuth2Configuration;
import com.infosys.app.config.feign.FeignReplayTokenConfiguration;
import com.infosys.cloud.common.bean.Department;
import com.infosys.cloud.common.bean.Enterprise;
import com.infosys.cloud.common.bean.User;
import java.util.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.condition.ConditionalOnClass;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@Service
@ConditionalOnClass(name = "com.infosys.app.bean.User")
public class SystemClient {

    @Autowired
    UserSystemClient userSystemClient;

    @Autowired
    ServiceSystemClient serviceSystemClient;

    public Department getDepartment(Long id) {
        return userSystemClient.getDepartment(id);
    }

    public Enterprise getEnterprise(Long id) {
        return userSystemClient.getEnterprise(id);
    }

    public Map getDictionary(String catalogCode) {
        return userSystemClient.getDictionary(catalogCode);
    }

    public User getAccount() {
        return serviceSystemClient.getAccount();
    }

    @FeignClient(name = "system-service", contextId = "ServiceSystemClient", configuration = DefaultFeignServerOAuth2Configuration.class)
    public interface UserSystemClient {
        @GetMapping("/system/api/department/{id}")
        Department getDepartment(@PathVariable("id") Long id);

        @GetMapping("/system/api/enterprise/{id}")
        Enterprise getEnterprise(@PathVariable("id") Long id);

        @GetMapping("/system/api/dictionary/{catalogCode}")
        Map getDictionary(@PathVariable("catalogCode") String catalogCode);
    }

    @FeignClient(name = "system-service", contextId = "UserSystemClient", configuration = FeignReplayTokenConfiguration.class)
    public interface ServiceSystemClient {
        @GetMapping("/system/api/account")
        User getAccount();
    }
}
