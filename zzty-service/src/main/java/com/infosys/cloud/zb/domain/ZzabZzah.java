package com.infosys.cloud.zb.domain;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import java.io.Serializable;

/**
 * <p>景点和分类的多对多关系表</p>
 *
 * @author: ${author}
 * @date: 2026-05-29 13:26:03
 */
@Schema(name = "课程预约和场地预约的关系")
@Entity
@IdClass(ZzabZzahKey.class)
@Table(name = "zzab_zzah")
public class ZzabZzah implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 课程ID
     */
    @Schema(name = "课程ID")
    @Id
    @Column(name = "zzab01")
    private Long zzab01;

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

    public Long getZzab01() {
        return zzab01;
    }

    public void setZzab01(Long zzab01) {
        this.zzab01 = zzab01;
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
