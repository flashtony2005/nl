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
 * <p>article_category_mapping Service</p>
 *
 * @author: ${author}
 * @date: 2023-07-04 15:57:08
 */
@Service
@Transactional
public class ArticleCategoryMappingService {

    private JdbcTemplateP jdbcTemplateP;

    private ArticleCategoryMappingRepository repository;

    public ArticleCategoryMappingService(JdbcTemplateP jdbcTemplateP, ArticleCategoryMappingRepository repository) {
        this.jdbcTemplateP = jdbcTemplateP;
        this.repository = repository;
    }

    /**
     * 文章和分类的多对多关系表列表
     * @param search 搜索条件
     * @param pageable 页信息
     * @return 文章和分类的多对多关系表清单
     */
    @Transactional(readOnly = true)
    public Page findAll(List<SearchBean> search, Pageable pageable) {
        String sql = "select * from article_category_mapping";
        return jdbcTemplateP.searchForPage(sql, pageable, search);
    }
}
