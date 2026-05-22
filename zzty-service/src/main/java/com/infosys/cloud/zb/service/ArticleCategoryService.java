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
 * <p>article_category Service</p>
 *
 * @author: ${author}
 * @date: 2023-07-04 15:57:08
 */
@Service
@Transactional
public class ArticleCategoryService {

    private JdbcTemplateP jdbcTemplateP;

    private ArticleCategoryRepository repository;

    public ArticleCategoryService(JdbcTemplateP jdbcTemplateP, ArticleCategoryRepository repository) {
        this.jdbcTemplateP = jdbcTemplateP;
        this.repository = repository;
    }

    /**
     * 文章分类表。标签、专题、类别等都属于category。列表
     * @param search 搜索条件
     * @param pageable 页信息
     * @return 文章分类表。标签、专题、类别等都属于category。清单
     */
    @Transactional(readOnly = true)
    public Page findAll(List<SearchBean> search, Pageable pageable) {
        String sql =
            "select a.*,ifnull(b.title,'') fjfl from article_category a left join article_category b on a.pid=b.id order by a.id desc";
        return jdbcTemplateP.searchForPage(sql, pageable, search);
    }

    /**
     * 获取排列序号
     * @return 排列序号
     */
    @Transactional(readOnly = true)
    public Integer getOrderNumber() {
        String sql = "select ifnull(max(order_number),0)+1 from article_category";
        Integer orderNumber = jdbcTemplateP.queryForObject(sql, Integer.class);
        return orderNumber;
    }
}
