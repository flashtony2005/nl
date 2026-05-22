package com.infosys.cloud.system.service;

import com.infosys.app.bean.SearchBean;
import com.infosys.app.jdbc.JdbcTemplateP;
import com.infosys.cloud.common.repository.OperationLogRepository;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * <p>operation_log Service</p>
 *
 * @author: ${author}
 * @date: 2021-11-01 16:53:58
 */
@Service
@Transactional
public class OperationLogService {

    private JdbcTemplateP jdbcTemplateP;

    private OperationLogRepository repository;

    public OperationLogService(JdbcTemplateP jdbcTemplateP, OperationLogRepository repository) {
        this.jdbcTemplateP = jdbcTemplateP;
        this.repository = repository;
    }

    /**
     * 列表
     * @param search
     * @param pageable
     * @return
     */
    @Transactional(readOnly = true)
    public Page findAll(List<SearchBean> search, Pageable pageable) {
        String sql = "select * from operation_log order by id desc";
        return jdbcTemplateP.searchForPage(sql, pageable, search);
    }
}
