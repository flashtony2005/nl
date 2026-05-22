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
 * <p>zzab Service</p>
 *
 * @author: ${author}
 * @date: 2026-05-11 15:59:19
 */
@Service
@Transactional
public class ZzabService {
    private JdbcTemplateP jdbcTemplateP;

    private ZzabRepository repository;

    public ZzabService(JdbcTemplateP jdbcTemplateP, ZzabRepository repository) {
        this.jdbcTemplateP = jdbcTemplateP;
        this.repository = repository;
    }

    /**
    * 课程预约列表
    * @param search 搜索条件
    * @param pageable 页信息
    * @return 课程预约清单
    */
    @Transactional(readOnly = true)
    public Page findAll(List<SearchBean> search, Pageable pageable) {
        String sql = "select * from zzab";
        return jdbcTemplateP.searchForPage(sql, pageable, search);
    }
}
