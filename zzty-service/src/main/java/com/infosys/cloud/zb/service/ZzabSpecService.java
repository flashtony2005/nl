package com.infosys.cloud.zb.service;

import com.infosys.app.bean.SearchBean;
import com.infosys.app.jdbc.JdbcTemplateP;
import com.infosys.cloud.zb.domain.*;
import com.infosys.cloud.zb.repository.*;
import java.math.BigDecimal;
import java.util.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * <p>zzab_spec Service</p>
 *
 * @author: ${author}
 * @date: 2026-05-29 09:30:03
 */
@Service
@Transactional
public class ZzabSpecService {

    private JdbcTemplateP jdbcTemplateP;

    private ZzabSpecRepository repository;

    public ZzabSpecService(JdbcTemplateP jdbcTemplateP, ZzabSpecRepository repository) {
        this.jdbcTemplateP = jdbcTemplateP;
        this.repository = repository;
    }

    /**
     * 课程规格列表
     * @param search 搜索条件
     * @param pageable 页信息
     * @return 课程规格清单
     */
    @Transactional(readOnly = true)
    public Page findAll(List<SearchBean> search, Pageable pageable) {
        String sql = "select * from zzab_spec";
        return jdbcTemplateP.searchForPage(sql, pageable, search);
    }
}
