package com.infosys.cloud.common.service;

import com.infosys.app.service.ErrorLogService;
import com.infosys.cloud.common.domain.ErrorLog;
import com.infosys.cloud.common.repository.ErrorLogRepository;
import java.io.ByteArrayOutputStream;
import java.io.PrintStream;
import java.util.Arrays;
import org.aspectj.lang.JoinPoint;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnClass;
import org.springframework.stereotype.Service;

@Service
@ConditionalOnClass(name = "com.infosys.app.service.ErrorLogService")
public class ErrorLogServiceImpl implements ErrorLogService {

    @Autowired
    private ErrorLogRepository errorLogRepository;

    @Value("${spring.application.name}")
    private String applicationName;

    @Override
    public void accept(LogBean logBean) {
        try (ByteArrayOutputStream os = new ByteArrayOutputStream(); PrintStream ps = new PrintStream(os)) {
            Throwable error = logBean.getError();
            JoinPoint joinPoint = logBean.getJoinPoint();
            error.printStackTrace(ps);
            ErrorLog errorLog = new ErrorLog();
            errorLog.setService(applicationName);
            errorLog.setCreateTime(logBean.getNow());
            errorLog.setCause(error.getCause() == null ? null : error.getCause().toString());
            errorLog.setMessage(error.getMessage());
            errorLog.setStack(os.toString());
            errorLog.setClazz(joinPoint.getTarget().getClass().getName());
            errorLog.setMethod(joinPoint.getSignature().getName());
            errorLog.setArguments(Arrays.toString(joinPoint.getArgs()));
            errorLogRepository.save(errorLog);
        } catch (Exception ignored) {}
    }
}
