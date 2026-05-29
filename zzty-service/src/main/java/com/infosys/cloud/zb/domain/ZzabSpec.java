package com.infosys.cloud.zb.domain;

import com.infosys.cloud.common.domain.BaseEntity;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.io.Serializable;
import java.math.BigDecimal;

/**
 * <p>课程规格</p>
 *
 * @author: ${author}
 * @date: 2026-05-29 09:30:03
 */
@Schema(name = "课程规格")
@Entity
@Table(name = "zzab_spec")
public class ZzabSpec extends BaseEntity implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键ID
     */
    @Schema(name = "主键ID")
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "zzab_spec01")
    private Long zzabSpec01;

    /**
     * 课程ID
     */
    @Schema(name = "课程ID")
    @Column(name = "zzab_spec02")
    private Long zzabSpec02;

    /**
     * 课程价格
     */
    @Schema(name = "课程价格")
    @Column(name = "zzab_spec03")
    private BigDecimal zzabSpec03;

    /**
     * 课程节数
     */
    @Schema(name = "课程节数")
    @Column(name = "zzab_spec04")
    private Integer zzabSpec04;

    /**
     * 单节时长
     */
    @Schema(name = "单节时长")
    @Column(name = "zzab_spec05")
    private BigDecimal zzabSpec05;

    /**
     * 时长单位
     */
    @Schema(name = "时长单位")
    @Size(max = 50)
    @Column(name = "zzab_spec06", length = 50)
    private String zzabSpec06;

    /**
     * 规格名称
     */
    @Schema(name = "规格名称")
    @Size(max = 255)
    @Column(name = "zzab_spec07", length = 255)
    private String zzabSpec07;

    /**
     * 价格显示
     */
    @Schema(name = "价格显示")
    @Size(max = 255)
    @Column(name = "zzab_spec08", length = 255)
    private String zzabSpec08;

    public Long getZzabSpec01() {
        return zzabSpec01;
    }

    public void setZzabSpec01(Long zzabSpec01) {
        this.zzabSpec01 = zzabSpec01;
    }

    public Long getZzabSpec02() {
        return zzabSpec02;
    }

    public void setZzabSpec02(Long zzabSpec02) {
        this.zzabSpec02 = zzabSpec02;
    }

    public BigDecimal getZzabSpec03() {
        return zzabSpec03;
    }

    public void setZzabSpec03(BigDecimal zzabSpec03) {
        this.zzabSpec03 = zzabSpec03;
    }

    public Integer getZzabSpec04() {
        return zzabSpec04;
    }

    public void setZzabSpec04(Integer zzabSpec04) {
        this.zzabSpec04 = zzabSpec04;
    }

    public BigDecimal getZzabSpec05() {
        return zzabSpec05;
    }

    public void setZzabSpec05(BigDecimal zzabSpec05) {
        this.zzabSpec05 = zzabSpec05;
    }

    public String getZzabSpec06() {
        return zzabSpec06;
    }

    public void setZzabSpec06(String zzabSpec06) {
        this.zzabSpec06 = zzabSpec06;
    }

    public String getZzabSpec07() {
        return zzabSpec07;
    }

    public void setZzabSpec07(String zzabSpec07) {
        this.zzabSpec07 = zzabSpec07;
    }

    public String getZzabSpec08() {
        return zzabSpec08;
    }

    public void setZzabSpec08(String zzabSpec08) {
        this.zzabSpec08 = zzabSpec08;
    }
}
