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
 * <p>department Service</p>
 *
 * @author: ${author}
 * @date: 2021-06-17 10:46:04
 */
@Service
@Transactional
public class DepartmentService {

    private JdbcTemplateP jdbcTemplateP;

    private DepartmentRepository repository;

    public DepartmentService(JdbcTemplateP jdbcTemplateP, DepartmentRepository repository) {
        this.jdbcTemplateP = jdbcTemplateP;
        this.repository = repository;
    }

    /**
     * 部门信息列表
     * @param search
     * @param pageable
     * @return
     */
    @Transactional(readOnly = true)
    public Page findAll(List<SearchBean> search, Pageable pageable) {
        String sql = "select * from department order by IFNULL(parent_department,id) ";
        return jdbcTemplateP.searchForPage(sql, pageable, search);
    }
}
