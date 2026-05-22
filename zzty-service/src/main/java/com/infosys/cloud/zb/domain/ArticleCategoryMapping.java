package com.infosys.cloud.zb.domain;

import com.infosys.cloud.common.domain.BaseEntity;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import java.io.Serializable;

/**
 * <p>文章和分类的多对多关系表</p>
 *
 * @author: ${author}
 * @date: 2023-07-04 15:57:08
 */
@Schema(name = "文章和分类的多对多关系表")
@Entity
@IdClass(ArticleCategoryKey.class)
@Table(name = "article_category_mapping")
public class ArticleCategoryMapping extends BaseEntity implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 文章ID
     */
    @Schema(name = "文章ID")
    @Id
    @Column(name = "article_id")
    private Integer articleId;

    /**
     * 分类ID
     */
    @Schema(name = "分类ID")
    @Id
    @Column(name = "category_id")
    private Integer categoryId;

    /**
     * 排序
     */
    @Schema(name = "排序")
    @Column(name = "order_num")
    private Integer orderNum;

    public Integer getArticleId() {
        return articleId;
    }

    public void setArticleId(Integer articleId) {
        this.articleId = articleId;
    }

    public Integer getCategoryId() {
        return categoryId;
    }

    public void setCategoryId(Integer categoryId) {
        this.categoryId = categoryId;
    }

    public Integer getOrderNum() {
        return orderNum;
    }

    public void setOrderNum(Integer orderNum) {
        this.orderNum = orderNum;
    }
}
