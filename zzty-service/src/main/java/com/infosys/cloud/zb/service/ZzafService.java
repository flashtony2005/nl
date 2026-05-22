package com.infosys.cloud.zb.service;

import com.infosys.cloud.zb.domain.*;
import com.infosys.cloud.zb.repository.*;
import com.infosys.app.bean.SearchBean;
import com.infosys.app.jdbc.JdbcTemplateP;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

/**
 * <p>zzaf Service</p>
 *
 * @author: ${author}
 * @date: 2026-05-11 16:55:44
 */
@Service
@Transactional
public class ZzafService {
    private JdbcTemplateP jdbcTemplateP;

    private ZzafRepository repository;

    public ZzafService(JdbcTemplateP jdbcTemplateP, ZzafRepository repository) {
        this.jdbcTemplateP = jdbcTemplateP;
        this.repository = repository;
    }

    /**
    * 体育用品列表
    * @param search 搜索条件
    * @param pageable 页信息
    * @return 体育用品清单
    */
    @Transactional(readOnly = true)
    public Page findAll(List<SearchBean> search, Pageable pageable) {
        String sql = "select * from zzaf";
        return jdbcTemplateP.searchForPage(sql, pageable, search);
    }
}
