package com.infosys.cloud.zb.domain;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import java.io.Serializable;

/**
 * <p>赛事活动和场地的关系</p>
 *
 * @author: ${author}
 * @date: 2026-05-29 13:26:03
 */
@Schema(name = "赛事活动和场地的关系")
@Entity
@IdClass(ZzagZzahKey.class)
@Table(name = "zzag_zzah")
public class ZzagZzah implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 赛事活动ID
     */
    @Schema(name = "赛事活动ID")
    @Id
    @Column(name = "zzag01")
    private Long zzag01;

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

    public Long getZzag01() {
        return zzag01;
    }

    public void setZzag01(Long zzag01) {
        this.zzag01 = zzag01;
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
