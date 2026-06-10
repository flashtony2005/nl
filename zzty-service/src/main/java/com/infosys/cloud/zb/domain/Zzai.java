package com.infosys.cloud.zb.domain;

import com.infosys.cloud.common.domain.BaseEntity;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.io.Serializable;
import java.util.Date;

/**
 * <p>企业简介</p>
 *
 * @author: ${author}
 * @date: 2026-05-11 16:55:44
 */
@Schema(name = "企业简介")
@Entity
@Table(name = "zzai")
public class Zzai extends BaseEntity implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键ID
     */
    @Schema(name = "主键ID")
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "zzai01")
    private Long zzai01;

    /**
     * 企业名称
     */
    @Schema(name = "企业名称")
    @Size(max = 100)
    @Column(name = "zzai02", length = 100)
    private String zzai02;

    /**
     * 坐标x
     */
    @Schema(name = "坐标x")
    @Size(max = 50)
    @Column(name = "zzai03", length = 50)
    private String zzai03;

    /**
     * 坐标y
     */
    @Schema(name = "坐标y")
    @Size(max = 50)
    @Column(name = "zzai04", length = 50)
    private String zzai04;

    /**
     * 地址
     */
    @Schema(name = "地址")
    @Size(max = 200)
    @Column(name = "zzai05", length = 200)
    private String zzai05;

    /**
     * 宣传标语
     */
    @Schema(name = "宣传标语")
    @Size(max = 500)
    @Column(name = "zzai06", length = 500)
    private String zzai06;

    /**
     * 企业介绍
     */
    @Schema(name = "企业介绍")
    @Column(name = "zzai07")
    private String zzai07;

    /**
     * 师资力量
     */
    @Schema(name = "师资力量")
    @Column(name = "zzai08")
    private String zzai08;

    /**
     * 荣誉资质
     */
    @Schema(name = "荣誉资质")
    @Column(name = "zzai09")
    private String zzai09;

    /**
     * 联系电话
     */
    @Schema(name = "联系电话")
    @Column(name = "zzai10")
    private String zzai10;

    /**
     * 封面图
     */
    @Schema(name = "封面图")
    @Column(name = "zzai11")
    private String zzai11;

    public Long getZzai01() {
        return zzai01;
    }

    public void setZzai01(Long zzai01) {
        this.zzai01 = zzai01;
    }

    public String getZzai02() {
        return zzai02;
    }

    public void setZzai02(String zzai02) {
        this.zzai02 = zzai02;
    }

    public String getZzai03() {
        return zzai03;
    }

    public void setZzai03(String zzai03) {
        this.zzai03 = zzai03;
    }

    public String getZzai04() {
        return zzai04;
    }

    public void setZzai04(String zzai04) {
        this.zzai04 = zzai04;
    }

    public String getZzai05() {
        return zzai05;
    }

    public void setZzai05(String zzai05) {
        this.zzai05 = zzai05;
    }

    public String getZzai06() {
        return zzai06;
    }

    public void setZzai06(String zzai06) {
        this.zzai06 = zzai06;
    }

    public String getZzai07() {
        return zzai07;
    }

    public void setZzai07(String zzai07) {
        this.zzai07 = zzai07;
    }

    public String getZzai08() {
        return zzai08;
    }

    public void setZzai08(String zzai08) {
        this.zzai08 = zzai08;
    }

    public String getZzai09() {
        return zzai09;
    }

    public void setZzai09(String zzai09) {
        this.zzai09 = zzai09;
    }

    public String getZzai10() {
        return zzai10;
    }

    public void setZzai10(String zzai10) {
        this.zzai10 = zzai10;
    }

    public String getZzai11() {
        return zzai11;
    }

    public void setZzai11(String zzai11) {
        this.zzai11 = zzai11;
    }
}
