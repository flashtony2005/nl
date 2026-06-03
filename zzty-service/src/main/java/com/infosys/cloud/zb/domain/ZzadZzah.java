package com.infosys.cloud.zb.domain;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import java.io.Serializable;

/**
 * <p>团建活动和场地的关系</p>
 *
 * @author: ${author}
 * @date: 2026-05-29 13:26:03
 */
@Schema(name = "团建活动和场地的关系")
@Entity
@IdClass(ZzadZzahKey.class)
@Table(name = "zzad_zzah")
public class ZzadZzah implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 团建活动ID
     */
    @Schema(name = "团建活动ID")
    @Id
    @Column(name = "zzad01")
    private Long zzad01;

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

    public Long getZzad01() {
        return zzad01;
    }

    public void setZzad01(Long zzad01) {
        this.zzad01 = zzad01;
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
