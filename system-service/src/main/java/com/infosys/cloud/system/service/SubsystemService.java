package com.infosys.cloud.system.service;

import com.infosys.app.bean.SearchBean;
import com.infosys.app.jdbc.JdbcTemplateP;
import com.infosys.cloud.system.repository.*;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * <p>subsystem Service</p>
 *
 * @author: ${author}
 * @date: 2021-05-14 09:54:06
 */
@Service
@Transactional
public class SubsystemService {

    private JdbcTemplateP jdbcTemplateP;

    private SubsystemRepository repository;

    public SubsystemService(JdbcTemplateP jdbcTemplateP, SubsystemRepository repository) {
        this.jdbcTemplateP = jdbcTemplateP;
        this.repository = repository;
    }

    /**
     * 子系统列表
     * @param search
     * @param pageable
     * @return
     */
    @Transactional(readOnly = true)
    public Page findAll(List<SearchBean> search, Pageable pageable) {
        String sql = "select * from subsystem order by sort";
        return jdbcTemplateP.searchForPage(sql, pageable, search);
    }
}
