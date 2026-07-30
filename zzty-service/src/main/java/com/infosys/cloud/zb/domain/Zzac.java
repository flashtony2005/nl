package com.infosys.cloud.zb.domain;

import com.infosys.cloud.common.domain.BaseEntity;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.io.Serializable;
import java.math.BigDecimal;

/**
 * <p>农场研学</p>
 *
 * @author: ${author}
 * @date: 2026-05-11 16:55:44
 */
@Schema(name = "农场研学")
@Entity
@Table(name = "zzac")
public class Zzac extends BaseEntity implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键ID
     */
    @Schema(name = "主键ID")
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "zzac01")
    private Long zzac01;

    /**
     * 项目分类
     */
    @Schema(name = "项目分类")
    @Size(max = 50)
    @Column(name = "zzac02", length = 50)
    private String zzac02;

    /**
     * 项目主题
     */
    @Schema(name = "项目主题")
    @Size(max = 200)
    @Column(name = "zzac03", length = 200)
    private String zzac03;

    /**
     * 坐标x
     */
    @Schema(name = "坐标x")
    @Size(max = 50)
    @Column(name = "zzac04", length = 50)
    private String zzac04;

    /**
     * 坐标y
     */
    @Schema(name = "坐标y")
    @Size(max = 50)
    @Column(name = "zzac05", length = 50)
    private String zzac05;

    /**
     * 地址
     */
    @Schema(name = "地址")
    @Size(max = 200)
    @Column(name = "zzac06", length = 200)
    private String zzac06;

    /**
     * 适合人群
     */
    @Schema(name = "适合人群")
    @Size(max = 100)
    @Column(name = "zzac07", length = 100)
    private String zzac07;

    /**
     * 价格
     */
    @Schema(name = "价格")
    @Column(name = "zzac08")
    private BigDecimal zzac08;

    /**
     * 行程安排
     */
    @Schema(name = "行程安排")
    @Column(name = "zzac09")
    private String zzac09;

    /**
     * 亮点介绍
     */
    @Schema(name = "亮点介绍")
    @Column(name = "zzac10")
    private String zzac10;

    /**
     * 安全保障
     */
    @Schema(name = "安全保障")
    @Column(name = "zzac11")
    private String zzac11;

    /**
     * 图片
     */
    @Schema(name = "图片")
    @Size(max = 100)
    @Column(name = "zzac12", length = 100)
    private String zzac12;

    /**
     * 状态
     */
    @Schema(name = "状态")
    @Column(name = "zzac13")
    private Boolean zzac13;

    /**
     * 联系电话
     */
    @Schema(name = "联系电话")
    @Size(max = 50)
    @Column(name = "zzac14", length = 50)
    private String zzac14;

    /**
     * 排序
     */
    @Schema(name = "排序")
    @Column(name = "zzac15")
    private Integer zzac15;

    public Long getZzac01() {
        return zzac01;
    }

    public void setZzac01(Long zzac01) {
        this.zzac01 = zzac01;
    }

    public String getZzac02() {
        return zzac02;
    }

    public void setZzac02(String zzac02) {
        this.zzac02 = zzac02;
    }

    public String getZzac03() {
        return zzac03;
    }

    public void setZzac03(String zzac03) {
        this.zzac03 = zzac03;
    }

    public String getZzac04() {
        return zzac04;
    }

    public void setZzac04(String zzac04) {
        this.zzac04 = zzac04;
    }

    public String getZzac05() {
        return zzac05;
    }

    public void setZzac05(String zzac05) {
        this.zzac05 = zzac05;
    }

    public String getZzac06() {
        return zzac06;
    }

    public void setZzac06(String zzac06) {
        this.zzac06 = zzac06;
    }

    public String getZzac07() {
        return zzac07;
    }

    public void setZzac07(String zzac07) {
        this.zzac07 = zzac07;
    }

    public BigDecimal getZzac08() {
        return zzac08;
    }

    public void setZzac08(BigDecimal zzac08) {
        this.zzac08 = zzac08;
    }

    public String getZzac09() {
        return zzac09;
    }

    public void setZzac09(String zzac09) {
        this.zzac09 = zzac09;
    }

    public String getZzac10() {
        return zzac10;
    }

    public void setZzac10(String zzac10) {
        this.zzac10 = zzac10;
    }

    public String getZzac11() {
        return zzac11;
    }

    public void setZzac11(String zzac11) {
        this.zzac11 = zzac11;
    }

    public String getZzac12() {
        return zzac12;
    }

    public void setZzac12(String zzac12) {
        this.zzac12 = zzac12;
    }

    public Boolean getZzac13() {
        return zzac13;
    }

    public void setZzac13(Boolean zzac13) {
        this.zzac13 = zzac13;
    }

    public String getZzac14() {
        return zzac14;
    }

    public void setZzac14(String zzac14) {
        this.zzac14 = zzac14;
    }

    public Integer getZzac15() {
        return zzac15;
    }

    public void setZzac15(Integer zzac15) {
        this.zzac15 = zzac15;
    }
}
