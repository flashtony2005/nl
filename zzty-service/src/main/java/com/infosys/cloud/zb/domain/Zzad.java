package com.infosys.cloud.zb.domain;

import com.infosys.cloud.common.domain.BaseEntity;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.io.Serializable;
import java.math.BigDecimal;

/**
 * <p>团建活动</p>
 *
 * @author: ${author}
 * @date: 2026-05-11 16:55:44
 */
@Schema(name = "团建活动")
@Entity
@Table(name = "zzad")
public class Zzad extends BaseEntity implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键ID
     */
    @Schema(name = "主键ID")
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "zzad01")
    private Long zzad01;

    /**
     * 套餐分类
     */
    @Schema(name = "套餐分类")
    @Size(max = 50)
    @Column(name = "zzad02", length = 50)
    private String zzad02;

    /**
     * 套餐主题
     */
    @Schema(name = "套餐主题")
    @Size(max = 200)
    @Column(name = "zzad03", length = 200)
    private String zzad03;

    /**
     * 坐标x
     */
    @Schema(name = "坐标x")
    @Size(max = 50)
    @Column(name = "zzad04", length = 50)
    private String zzad04;

    /**
     * 坐标y
     */
    @Schema(name = "坐标y")
    @Size(max = 50)
    @Column(name = "zzad05", length = 50)
    private String zzad05;

    /**
     * 地址
     */
    @Schema(name = "地址")
    @Size(max = 200)
    @Column(name = "zzad06", length = 200)
    private String zzad06;

    /**
     * 适合人数
     */
    @Schema(name = "适合人数")
    @Size(max = 50)
    @Column(name = "zzad07", length = 50)
    private String zzad07;

    /**
     * 时长
     */
    @Schema(name = "时长")
    @Size(max = 50)
    @Column(name = "zzad08", length = 50)
    private String zzad08;

    /**
     * 价格
     */
    @Schema(name = "价格")
    @Column(name = "zzad09")
    private BigDecimal zzad09;

    /**
     * 流程安排
     */
    @Schema(name = "流程安排")
    @Column(name = "zzad10")
    private String zzad10;

    /**
     * 服务说明
     */
    @Schema(name = "服务说明")
    @Column(name = "zzad11")
    private String zzad11;

    /**
     * 注意事项
     */
    @Schema(name = "注意事项")
    @Column(name = "zzad12")
    private String zzad12;

    /**
     * 图片
     */
    @Schema(name = "图片")
    @Size(max = 100)
    @Column(name = "zzad13", length = 100)
    private String zzad13;

    /**
     * 状态
     */
    @Schema(name = "状态")
    @Column(name = "zzad14")
    private Boolean zzad14;

    /**
     * 图片
     */
    @Schema(name = "联系电话")
    @Size(max = 50)
    @Column(name = "zzad15", length = 50)
    private String zzad15;

    /**
     * 排序
     */
    @Schema(name = "排序")
    @Column(name = "zzad16")
    private Integer zzad16;

    public Long getZzad01() {
        return zzad01;
    }

    public void setZzad01(Long zzad01) {
        this.zzad01 = zzad01;
    }

    public String getZzad02() {
        return zzad02;
    }

    public void setZzad02(String zzad02) {
        this.zzad02 = zzad02;
    }

    public String getZzad03() {
        return zzad03;
    }

    public void setZzad03(String zzad03) {
        this.zzad03 = zzad03;
    }

    public String getZzad04() {
        return zzad04;
    }

    public void setZzad04(String zzad04) {
        this.zzad04 = zzad04;
    }

    public String getZzad05() {
        return zzad05;
    }

    public void setZzad05(String zzad05) {
        this.zzad05 = zzad05;
    }

    public String getZzad06() {
        return zzad06;
    }

    public void setZzad06(String zzad06) {
        this.zzad06 = zzad06;
    }

    public String getZzad07() {
        return zzad07;
    }

    public void setZzad07(String zzad07) {
        this.zzad07 = zzad07;
    }

    public String getZzad08() {
        return zzad08;
    }

    public void setZzad08(String zzad08) {
        this.zzad08 = zzad08;
    }

    public BigDecimal getZzad09() {
        return zzad09;
    }

    public void setZzad09(BigDecimal zzad09) {
        this.zzad09 = zzad09;
    }

    public String getZzad10() {
        return zzad10;
    }

    public void setZzad10(String zzad10) {
        this.zzad10 = zzad10;
    }

    public String getZzad11() {
        return zzad11;
    }

    public void setZzad11(String zzad11) {
        this.zzad11 = zzad11;
    }

    public String getZzad12() {
        return zzad12;
    }

    public void setZzad12(String zzad12) {
        this.zzad12 = zzad12;
    }

    public String getZzad13() {
        return zzad13;
    }

    public void setZzad13(String zzad13) {
        this.zzad13 = zzad13;
    }

    public Boolean getZzad14() {
        return zzad14;
    }

    public void setZzad14(Boolean zzad14) {
        this.zzad14 = zzad14;
    }

    public String getZzad15() {
        return zzad15;
    }

    public void setZzad15(String zzad15) {
        this.zzad15 = zzad15;
    }

    public Integer getZzad16() {
        return zzad16;
    }

    public void setZzad16(Integer zzad16) {
        this.zzad16 = zzad16;
    }
}
