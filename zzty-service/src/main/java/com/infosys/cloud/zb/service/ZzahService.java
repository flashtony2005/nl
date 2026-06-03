package com.infosys.cloud.zb.service;

import com.infosys.app.bean.SearchBean;
import com.infosys.app.jdbc.JdbcTemplateP;
import com.infosys.cloud.zb.domain.*;
import com.infosys.cloud.zb.repository.*;
import java.util.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * <p>zzah Service</p>
 *
 * @author: ${author}
 * @date: 2026-05-11 16:55:44
 */
@Service
@Transactional
public class ZzahService {

    private JdbcTemplateP jdbcTemplateP;

    private ZzahRepository repository;

    public ZzahService(JdbcTemplateP jdbcTemplateP, ZzahRepository repository) {
        this.jdbcTemplateP = jdbcTemplateP;
        this.repository = repository;
    }

    /**
     * 场地预约列表
     * @param search 搜索条件
     * @param pageable 页信息
     * @return 场地预约清单
     */
    @Transactional(readOnly = true)
    public Page findAll(List<SearchBean> search, Pageable pageable) {
        String sql = "select * from zzah";
        return jdbcTemplateP.searchForPage(sql, pageable, search);
    }

    @Transactional(readOnly = true)
    public List getAllList(String code) {
        String sql = "";
        return jdbcTemplateP.queryForList(sql);
    }
}
