package com.infosys.cloud.zb.domain;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.Column;
import java.io.Serializable;

public class ZzabZzahKey implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 课程ID
     */
    @Schema(name = "课程ID")
    @Column(name = "zzab01")
    private Long zzab01;

    /**
     * 场地ID
     */
    @Schema(name = "场地ID")
    @Column(name = "zzah01")
    private Long zzah01;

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
}
