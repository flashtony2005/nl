package com.infosys.cloud.zb.domain;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import java.io.Serializable;

/**
 * <p>农场研学和场地的关系</p>
 *
 * @author: ${author}
 * @date: 2026-05-29 13:26:03
 */
@Schema(name = "农场研学和场地的关系")
@Entity
@IdClass(ZzacZzahKey.class)
@Table(name = "zzac_zzah")
public class ZzacZzah implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 农场研学ID
     */
    @Schema(name = "农场研学ID")
    @Id
    @Column(name = "zzac01")
    private Long zzac01;

    /**
     * 场地ID
     */
    @Schema(name = "场地ID")
    @Id
    @Column(name = "zzah01")
    private Long zzah01;

    /**
     * 排序
     */
    @Schema(name = "排序")
    @Column(name = "order_num")
    private Integer orderNum;

    public Long getZzac01() {
        return zzac01;
    }

    public void setZzac01(Long zzac01) {
        this.zzac01 = zzac01;
    }

    public Long getZzah01() {
        return zzah01;
    }

    public void setZzah01(Long zzah01) {
        this.zzah01 = zzah01;
    }

    public Integer getOrderNum() {
        return orderNum;
    }

    public void setOrderNum(Integer orderNum) {
        this.orderNum = orderNum;
    }
}
