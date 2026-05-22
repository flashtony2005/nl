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
 * <p>zzag Service</p>
 *
 * @author: ${author}
 * @date: 2026-05-11 16:55:44
 */
@Service
@Transactional
public class ZzagService {
    private JdbcTemplateP jdbcTemplateP;

    private ZzagRepository repository;

    public ZzagService(JdbcTemplateP jdbcTemplateP, ZzagRepository repository) {
        this.jdbcTemplateP = jdbcTemplateP;
        this.repository = repository;
    }

    /**
    * 赛事活动列表
    * @param search 搜索条件
    * @param pageable 页信息
    * @return 赛事活动清单
    */
    @Transactional(readOnly = true)
    public Page findAll(List<SearchBean> search, Pageable pageable) {
        String sql = "select * from zzag";
        return jdbcTemplateP.searchForPage(sql, pageable, search);
    }
}
