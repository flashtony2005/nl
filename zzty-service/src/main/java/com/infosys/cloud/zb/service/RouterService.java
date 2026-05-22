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
 * <p>router Service</p>
 *
 * @author: ${author}
 * @date: 2023-04-24 17:03:02
 */
@Service
@Transactional
public class RouterService {

    private JdbcTemplateP jdbcTemplateP;

    private RouterRepository repository;

    public RouterService(JdbcTemplateP jdbcTemplateP, RouterRepository repository) {
        this.jdbcTemplateP = jdbcTemplateP;
        this.repository = repository;
    }

    /**
     * 线路列表
     * @param search 搜索条件
     * @param pageable 页信息
     * @return 线路清单
     */
    @Transactional(readOnly = true)
    public Page findAll(List<SearchBean> search, Pageable pageable) {
        String sql = "select * from router order by id desc";
        return jdbcTemplateP.searchForPage(sql, pageable, search);
    }
}
