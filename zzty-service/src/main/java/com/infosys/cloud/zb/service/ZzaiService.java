package com.infosys.cloud.zb.service;

import java.util.Date;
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
 * <p>zzai Service</p>
 *
 * @author: ${author}
 * @date: 2026-05-11 16:55:45
 */
@Service
@Transactional
public class ZzaiService {
    private JdbcTemplateP jdbcTemplateP;

    private ZzaiRepository repository;

    public ZzaiService(JdbcTemplateP jdbcTemplateP, ZzaiRepository repository) {
        this.jdbcTemplateP = jdbcTemplateP;
        this.repository = repository;
    }

    /**
    * 企业简介列表
    * @param search 搜索条件
    * @param pageable 页信息
    * @return 企业简介清单
    */
    @Transactional(readOnly = true)
    public Page findAll(List<SearchBean> search, Pageable pageable) {
        String sql = "select * from zzai";
        return jdbcTemplateP.searchForPage(sql, pageable, search);
    }
}
