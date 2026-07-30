package com.infosys.cloud.zb.domain;

import com.infosys.cloud.common.domain.BaseEntity;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import jakarta.validation.constraints.Size;
import java.io.Serializable;

/**
 * <p>场地建设</p>
 *
 * @author: ${author}
 * @date: 2026-05-11 16:55:44
 */
@Schema(name = "场地建设")
@Entity
@Table(name = "zzaj")
public class Zzaj extends BaseEntity implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键ID
     */
    @Schema(name = "主键ID")
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "zzaj01")
    private Long zzaj01;

    /**
     * 企业名称
     */
    @Schema(name = "名称")
    @Size(max = 100)
    @Column(name = "zzaj02", length = 100)
    private String zzaj02;

    /**
     * 坐标x
     */
    @Schema(name = "坐标x")
    @Size(max = 50)
    @Column(name = "zzaj03", length = 50)
    private String zzaj03;

    /**
     * 坐标y
     */
    @Schema(name = "坐标y")
    @Size(max = 50)
    @Column(name = "zzaj04", length = 50)
    private String zzaj04;

    /**
     * 地址
     */
    @Schema(name = "地址")
    @Size(max = 200)
    @Column(name = "zzaj05", length = 200)
    private String zzaj05;

    /**
     * 球场建设
     */
    @Schema(name = "球场建设")
    @Size(max = 500)
    @Column(name = "zzaj06", length = 500)
    private String zzaj06;

    /**
     * 工程展示
     */
    @Schema(name = "工程展示")
    @Column(name = "zzaj07")
    private String zzaj07;

    /**
     * 师资力量
     */
    @Schema(name = "联系电话")
    @Column(name = "zzaj08")
    private String zzaj08;

    /**
     * 封面图
     */
    @Schema(name = "封面图")
    @Column(name = "zzaj09")
    private String zzaj09;

    /**
     * 排序
     */
    @Schema(name = "排序")
    @Column(name = "zzaj10")
    private Integer zzaj10;

    public Long getZzaj01() {
        return zzaj01;
    }

    public void setZzaj01(Long zzaj01) {
        this.zzaj01 = zzaj01;
    }

    public String getZzaj02() {
        return zzaj02;
    }

    public void setZzaj02(String zzaj02) {
        this.zzaj02 = zzaj02;
    }

    public String getZzaj03() {
        return zzaj03;
    }

    public void setZzaj03(String zzaj03) {
        this.zzaj03 = zzaj03;
    }

    public String getZzaj04() {
        return zzaj04;
    }

    public void setZzaj04(String zzaj04) {
        this.zzaj04 = zzaj04;
    }

    public String getZzaj05() {
        return zzaj05;
    }

    public void setZzaj05(String zzaj05) {
        this.zzaj05 = zzaj05;
    }

    public String getZzaj06() {
        return zzaj06;
    }

    public void setZzaj06(String zzaj06) {
        this.zzaj06 = zzaj06;
    }

    public String getZzaj07() {
        return zzaj07;
    }

    public void setZzaj07(String zzaj07) {
        this.zzaj07 = zzaj07;
    }

    public String getZzaj08() {
        return zzaj08;
    }

    public void setZzaj08(String zzaj08) {
        this.zzaj08 = zzaj08;
    }

    public String getZzaj09() {
        return zzaj09;
    }

    public void setZzaj09(String zzaj09) {
        this.zzaj09 = zzaj09;
    }

    public Integer getZzaj10() {
        return zzaj10;
    }

    public void setZzaj10(Integer zzaj10) {
        this.zzaj10 = zzaj10;
    }
}
