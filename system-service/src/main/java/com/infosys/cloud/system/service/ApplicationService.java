package com.infosys.cloud.system.service;

import com.infosys.app.bean.SearchBean;
import com.infosys.app.jdbc.JdbcTemplateP;
import com.infosys.cloud.system.domain.*;
import com.infosys.cloud.system.repository.*;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * <p>application Service</p>
 *
 * @author: ${author}
 * @date: 2022-02-09 16:19:48
 */
@Service
@Transactional
public class ApplicationService {

    private JdbcTemplateP jdbcTemplateP;

    private ApplicationRepository repository;

    public ApplicationService(JdbcTemplateP jdbcTemplateP, ApplicationRepository repository) {
        this.jdbcTemplateP = jdbcTemplateP;
        this.repository = repository;
    }

    /**
     * 应用管理列表
     * @param search
     * @param pageable
     * @return
     */
    @Transactional(readOnly = true)
    public Page findAll(List<SearchBean> search, Pageable pageable) {
        String sql = "select * from application";
        return jdbcTemplateP.searchForPage(sql, pageable, search);
    }
}
