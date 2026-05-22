package com.infosys.cloud.system.service;

import com.infosys.app.bean.SearchBean;
import com.infosys.app.jdbc.JdbcTemplateP;
import com.infosys.cloud.system.domain.*;
import com.infosys.cloud.system.repository.*;
import java.util.List;
import java.util.Map;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * <p>dictionary Service</p>
 *
 * @author: ${author}
 * @date: 2021-05-19 10:09:00
 */
@Service
@Transactional
public class DictionaryService {

    private JdbcTemplateP jdbcTemplateP;

    private DictionaryRepository repository;

    public DictionaryService(JdbcTemplateP jdbcTemplateP, DictionaryRepository repository) {
        this.jdbcTemplateP = jdbcTemplateP;
        this.repository = repository;
    }

    /**
     * 数据字典列表
     * @param search
     * @param pageable
     * @return
     */
    @Transactional(readOnly = true)
    public Page findAll(List<SearchBean> search, Pageable pageable) {
        String sql =
            "select catalog_code,catalog_name, GROUP_CONCAT(name) params from dictionary " +
            "GROUP BY catalog_code,catalog_name " +
            "order by catalog_code";
        Page<Map> p = jdbcTemplateP.searchForPage(sql, pageable, search);
        return p;
    }
}
