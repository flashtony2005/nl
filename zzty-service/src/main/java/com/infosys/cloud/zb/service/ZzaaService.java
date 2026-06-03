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
 * <p>zzaa Service</p>
 *
 * @author: ${author}
 * @date: 2026-05-09 11:19:57
 */
@Service
@Transactional
public class ZzaaService {

    private JdbcTemplateP jdbcTemplateP;

    private ZzaaRepository repository;

    public ZzaaService(JdbcTemplateP jdbcTemplateP, ZzaaRepository repository) {
        this.jdbcTemplateP = jdbcTemplateP;
        this.repository = repository;
    }

    /**
     * 首页图片或视频列表
     * @param search 搜索条件
     * @param pageable 页信息
     * @return 首页图片或视频清单
     */
    @Transactional(readOnly = true)
    public Page findAll(List<SearchBean> search, Pageable pageable) {
        String sql = "select * from zzaa";
        return jdbcTemplateP.searchForPage(sql, pageable, search);
    }

    @Transactional(readOnly = true)
    public List getMainList(Integer limit, String zzaa03) {
        String sql = "select * from zzaa where zzaa08=true and zzaa03=? order by zzaa04 asc limit ?";
        return jdbcTemplateP.queryForList(sql, zzaa03, limit);
    }
}
