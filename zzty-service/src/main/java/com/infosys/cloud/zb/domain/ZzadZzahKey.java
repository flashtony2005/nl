package com.infosys.cloud.zb.domain;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.Column;
import java.io.Serializable;

public class ZzadZzahKey implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 团建活动ID
     */
    @Schema(name = "团建活动ID")
    @Column(name = "zzad01")
    private Long zzad01;

    /**
     * 场地ID
     */
    @Schema(name = "场地ID")
    @Column(name = "zzah01")
    private Long zzah01;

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
}
