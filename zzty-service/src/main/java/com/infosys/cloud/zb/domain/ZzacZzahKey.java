package com.infosys.cloud.zb.domain;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.Column;
import java.io.Serializable;

public class ZzacZzahKey implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 课程ID
     */
    @Schema(name = "课程ID")
    @Column(name = "zzac01")
    private Long zzac01;

    /**
     * 场地ID
     */
    @Schema(name = "场地ID")
    @Column(name = "zzah01")
    private Long zzah01;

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
}
