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
 * <p>article Service</p>
 *
 * @author: ${author}
 * @date: 2023-07-04 15:57:08
 */
@Service
@Transactional
public class ArticleService {

    private JdbcTemplateP jdbcTemplateP;

    private ArticleRepository repository;

    public ArticleService(JdbcTemplateP jdbcTemplateP, ArticleRepository repository) {
        this.jdbcTemplateP = jdbcTemplateP;
        this.repository = repository;
    }

    /**
     * 文章表列表
     * @param search 搜索条件
     * @param pageable 页信息
     * @return 文章表清单
     */
    @Transactional(readOnly = true)
    public Page findAll(List<SearchBean> search, Pageable pageable) {
        String sql =
            "select article.*,group_concat(article_category.title) article_category_title " +
            "from article left join article_category_mapping on article_id=article.id " +
            "left join article_category on category_id=article_category.id " +
            "group by article.id order by article.id desc";
        return jdbcTemplateP.searchForPage(sql, pageable, search);
    }

    /**
     * 获取排列序号
     * @return 排列序号
     */
    @Transactional(readOnly = true)
    public Integer getOrderNumber() {
        String sql = "select ifnull(max(order_number),0)+1 from article";
        Integer orderNumber = jdbcTemplateP.queryForObject(sql, Integer.class);
        return orderNumber;
    }
}
