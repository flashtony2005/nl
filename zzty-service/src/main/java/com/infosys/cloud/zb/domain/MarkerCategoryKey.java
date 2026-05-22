package com.infosys.cloud.zb.domain;

import com.infosys.cloud.common.domain.BaseEntity;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import java.io.Serializable;

public class MarkerCategoryKey implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 景点ID
     */
    @Schema(name = "景点ID")
    @Column(name = "marker_id")
    private Integer markerId;

    /**
     * 分类ID
     */
    @Schema(name = "分类ID")
    @Column(name = "category_id")
    private Integer categoryId;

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
}
