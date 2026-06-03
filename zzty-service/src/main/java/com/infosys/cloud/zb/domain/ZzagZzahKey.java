package com.infosys.cloud.zb.domain;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.Column;
import java.io.Serializable;

public class ZzagZzahKey implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 赛事活动ID
     */
    @Schema(name = "赛事活动ID")
    @Column(name = "zzag01")
    private Long zzag01;

    /**
     * 场地ID
     */
    @Schema(name = "场地ID")
    @Column(name = "zzah01")
    private Long zzah01;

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
}
