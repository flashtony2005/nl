package com.infosys.cloud.zb.service;

import com.infosys.app.bean.SearchBean;
import com.infosys.app.jdbc.JdbcTemplateP;
import com.infosys.cloud.zb.repository.ZzakRepository;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * <p>zzak Service</p>
 *
 * @author: ${author}
 * @date: 2026-05-11 16:55:44
 */
@Service
@Transactional
public class ZzakService {

    private JdbcTemplateP jdbcTemplateP;

    private ZzakRepository repository;

    public ZzakService(JdbcTemplateP jdbcTemplateP, ZzakRepository repository) {
        this.jdbcTemplateP = jdbcTemplateP;
        this.repository = repository;
    }

    /**
     * 列表
     * @param search 搜索条件
     * @param pageable 页信息
     * @return 体育用品清单
     */
    @Transactional(readOnly = true)
    public Page findAll(List<SearchBean> search, Pageable pageable) {
        String sql = "select * from zzak order by zzak09 asc,zzak01 desc";
        return jdbcTemplateP.searchForPage(sql, pageable, search);
    }

    /**
     * 列表
     * @return 列表
     */
    @Transactional(readOnly = true)
    public List getList(String zzak02, String zzak06) {
        String sql = "select * from zzak where zzak02=? and zzak08=true and zzak06 like ? order by zzak09 asc,zzak01 desc";
        return jdbcTemplateP.queryForList(sql, zzak02, "%" + zzak06 + "%");
    }
}
