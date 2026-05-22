package com.infosys.cloud.system.service;

import com.infosys.app.bean.SearchBean;
import com.infosys.app.jdbc.JdbcTemplateP;
import com.infosys.cloud.common.repository.ErrorLogRepository;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * <p>error_log Service</p>
 *
 * @author: ${author}
 * @date: 2022-03-10 15:07:56
 */
@Service
@Transactional
public class ErrorLogService {

    private JdbcTemplateP jdbcTemplateP;

    private ErrorLogRepository repository;

    public ErrorLogService(JdbcTemplateP jdbcTemplateP, ErrorLogRepository repository) {
        this.jdbcTemplateP = jdbcTemplateP;
        this.repository = repository;
    }

    /**
     * 错误日志列表
     * @param search
     * @param pageable
     * @return
     */
    @Transactional(readOnly = true)
    public Page findAll(List<SearchBean> search, Pageable pageable) {
        String sql = "select id, create_time, service, message, cause, clazz, method, arguments from error_log order by id desc";
        return jdbcTemplateP.searchForPage(sql, pageable, search);
    }
}
