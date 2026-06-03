package com.infosys.cloud.zb.service;

import com.infosys.app.bean.SearchBean;
import com.infosys.app.jdbc.JdbcTemplateP;
import com.infosys.cloud.zb.domain.*;
import com.infosys.cloud.zb.repository.*;
import java.util.*;
import java.util.Date;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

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

    @Transactional(readOnly = true)
    public List getAllList(String zzag02) {
        if (zzag02 != null && !"".equals(zzag02)) {
            String sql = "select * from zzag where zzag12=true and zzag02 like ? order by zzag01 desc";
            return jdbcTemplateP.queryForList(sql, zzag02);
        } else {
            String sql = "select * from zzag where zzag12=true order by zzag01 desc";
            return jdbcTemplateP.queryForList(sql);
        }
    }
}
