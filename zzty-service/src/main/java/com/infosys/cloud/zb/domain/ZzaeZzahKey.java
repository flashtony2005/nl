package com.infosys.cloud.zb.domain;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.Column;
import java.io.Serializable;

public class ZzaeZzahKey implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 找搭子ID
     */
    @Schema(name = "找搭子ID")
    @Column(name = "zzae01")
    private Long zzae01;

    /**
     * 场地ID
     */
    @Schema(name = "场地ID")
    @Column(name = "zzah01")
    private Long zzah01;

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
}
