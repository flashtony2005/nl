package com.infosys.cloud.zb.domain;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import java.io.Serializable;

/**
 * <p>找搭子和场地的关系</p>
 *
 * @author: ${author}
 * @date: 2026-05-29 13:26:03
 */
@Schema(name = "找搭子和场地的关系")
@Entity
@IdClass(ZzaeZzahKey.class)
@Table(name = "zzae_zzah")
public class ZzaeZzah implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 找搭子ID
     */
    @Schema(name = "找搭子ID")
    @Id
    @Column(name = "zzae01")
    private Long zzae01;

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

    public Long getZzae01() {
        return zzae01;
    }

    public void setZzae01(Long zzae01) {
        this.zzae01 = zzae01;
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
