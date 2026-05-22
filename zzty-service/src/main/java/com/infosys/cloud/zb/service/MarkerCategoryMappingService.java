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
 * <p>marker_category_mapping Service</p>
 *
 * @author: ${author}
 * @date: 2023-08-01 16:46:08
 */
@Service
@Transactional
public class MarkerCategoryMappingService {

    private JdbcTemplateP jdbcTemplateP;

    private MarkerCategoryMappingRepository repository;

    public MarkerCategoryMappingService(JdbcTemplateP jdbcTemplateP, MarkerCategoryMappingRepository repository) {
        this.jdbcTemplateP = jdbcTemplateP;
        this.repository = repository;
    }

    /**
     * 景点和分类的多对多关系表列表
     * @param search 搜索条件
     * @param pageable 页信息
     * @return 景点和分类的多对多关系表清单
     */
    @Transactional(readOnly = true)
    public Page findAll(List<SearchBean> search, Pageable pageable) {
        String sql = "select * from marker_category_mapping";
        return jdbcTemplateP.searchForPage(sql, pageable, search);
    }
}
