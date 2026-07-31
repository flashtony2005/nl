package com.infosys.cloud.zb.service;

import com.infosys.app.bean.SearchBean;
import com.infosys.app.jdbc.JdbcTemplateP;
import com.infosys.cloud.zb.repository.ZzajRepository;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * <p>zzaj Service</p>
 *
 * @author: ${author}
 * @date: 2026-05-11 16:55:45
 */
@Service
@Transactional
public class ZzajService {

    private JdbcTemplateP jdbcTemplateP;

    private ZzajRepository repository;

    public ZzajService(JdbcTemplateP jdbcTemplateP, ZzajRepository repository) {
        this.jdbcTemplateP = jdbcTemplateP;
        this.repository = repository;
    }

    /**
     * 场地建设列表
     * @param search 搜索条件
     * @param pageable 页信息
     * @return 场地建设列表
     */
    @Transactional(readOnly = true)
    public Page findAll(List<SearchBean> search, Pageable pageable) {
        String sql = "select * from zzaj order by zzaj10 asc,zzaj01 desc";
        return jdbcTemplateP.searchForPage(sql, pageable, search);
    }
}
