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
 * <p>permission Service</p>
 *
 * @author: ${author}
 * @date: 2021-05-14 10:08:31
 */
@Service
@Transactional
public class PermissionService {

    private JdbcTemplateP jdbcTemplateP;

    private PermissionRepository repository;

    public PermissionService(JdbcTemplateP jdbcTemplateP, PermissionRepository repository) {
        this.jdbcTemplateP = jdbcTemplateP;
        this.repository = repository;
    }

    /**
     * 权限设置列表
     * @param search
     * @param pageable
     * @return
     */
    @Transactional(readOnly = true)
    public Page findAll(List<SearchBean> search, Pageable pageable) {
        String sql = "select * from permission";
        return jdbcTemplateP.searchForPage(sql, pageable, search);
    }
}
