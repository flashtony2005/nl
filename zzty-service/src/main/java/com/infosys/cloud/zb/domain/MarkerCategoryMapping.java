package com.infosys.cloud.zb.domain;

import com.infosys.cloud.common.domain.BaseEntity;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import java.io.Serializable;

/**
 * <p>景点和分类的多对多关系表</p>
 *
 * @author: ${author}
 * @date: 2023-08-01 16:46:08
 */
@Schema(name = "景点和分类的多对多关系表")
@Entity
@IdClass(MarkerCategoryKey.class)
@Table(name = "marker_category_mapping")
public class MarkerCategoryMapping extends BaseEntity implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 景点ID
     */
    @Schema(name = "景点ID")
    @Id
    @Column(name = "marker_id")
    private Integer markerId;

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

    public Integer getMarkerId() {
        return markerId;
    }

    public void setMarkerId(Integer markerId) {
        this.markerId = markerId;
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
