package com.infosys.cloud.develop.service;

import com.infosys.app.bean.SearchBean;
import com.infosys.app.jdbc.JdbcTemplateP;
import com.infosys.cloud.develop.domain.*;
import com.infosys.cloud.develop.repository.*;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * <p>field_dictionary Service</p>
 *
 * @author: ${author}
 * @date: 2022-03-26 09:32:17
 */
@Service
@Transactional
public class FieldDictionaryService {

    private JdbcTemplateP jdbcTemplateP;

    private FieldDictionaryRepository repository;

    public FieldDictionaryService(JdbcTemplateP jdbcTemplateP, FieldDictionaryRepository repository) {
        this.jdbcTemplateP = jdbcTemplateP;
        this.repository = repository;
    }

    /**
     * 表字段数据字典配置列表
     * @param search 搜索条件
     * @param pageable 页信息
     * @return 表字段数据字典配置清单
     */
    @Transactional(readOnly = true)
    public Page findAll(List<SearchBean> search, Pageable pageable) {
        String sql = "select * from field_dictionary";
        return jdbcTemplateP.searchForPage(sql, pageable, search);
    }

    public List findAllDictionaryCatalog() {
        String sql = "select distinct catalog_code id, catalog_name text from dictionary order by catalog_code ";
        return jdbcTemplateP.queryForList(sql);
    }
}
