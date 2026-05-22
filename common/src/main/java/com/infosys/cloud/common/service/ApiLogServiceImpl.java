package com.infosys.cloud.common.service;

import com.infosys.app.service.ApiLogService;
import com.infosys.cloud.common.domain.OperationLog;
import com.infosys.cloud.common.repository.OperationLogRepository;
import com.infosys.framework.config.InfosysConstants;
import java.util.Arrays;
import java.util.Collection;
import org.springframework.boot.autoconfigure.condition.ConditionalOnClass;
import org.springframework.core.env.Environment;
import org.springframework.stereotype.Service;

@Service
@ConditionalOnClass(name = "com.infosys.app.service.ApiLogService")
public class ApiLogServiceImpl implements ApiLogService {

    private OperationLogRepository repository;

    private boolean isDev;

    public ApiLogServiceImpl(OperationLogRepository repository, Environment env) {
        this.repository = repository;
        Collection<String> activeProfiles = Arrays.asList(env.getActiveProfiles());
        isDev = env.getActiveProfiles().length == 0 || activeProfiles.contains(InfosysConstants.SPRING_PROFILE_DEVELOPMENT);
    }

    @Override
    public void accept(ApiLogBean apiLogBean) {
        if (!isDev) {
            OperationLog log = new OperationLog();
            log.setUser(apiLogBean.getUser());
            log.setOperation(apiLogBean.getOperation());
            log.setOperationTime(apiLogBean.getNow());
            log.setIp(apiLogBean.getIp());
            log.setUrl(apiLogBean.getUrl());
            repository.save(log);
        }
    }
}
