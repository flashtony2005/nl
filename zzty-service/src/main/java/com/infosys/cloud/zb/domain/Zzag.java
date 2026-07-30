package com.infosys.cloud.zb.domain;

import com.infosys.cloud.common.domain.BaseEntity;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.io.Serializable;
import java.util.Date;

/**
 * <p>赛事活动</p>
 *
 * @author: ${author}
 * @date: 2026-05-11 16:55:44
 */
@Schema(name = "赛事活动")
@Entity
@Table(name = "zzag")
public class Zzag extends BaseEntity implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键ID
     */
    @Schema(name = "主键ID")
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "zzag01")
    private Long zzag01;

    /**
     * 标题名称
     */
    @Schema(name = "标题名称")
    @Size(max = 100)
    @Column(name = "zzag02", length = 100)
    private String zzag02;

    /**
     * 坐标x
     */
    @Schema(name = "坐标x")
    @Size(max = 50)
    @Column(name = "zzag03", length = 50)
    private String zzag03;

    /**
     * 坐标y
     */
    @Schema(name = "坐标y")
    @Size(max = 50)
    @Column(name = "zzag04", length = 50)
    private String zzag04;

    /**
     * 地址
     */
    @Schema(name = "地址")
    @Size(max = 200)
    @Column(name = "zzag05", length = 200)
    private String zzag05;

    /**
     * 活动开始日期
     */
    @Schema(name = "活动开始日期")
    @Column(name = "zzag06")
    private Date zzag06;

    /**
     * 活动结束日期
     */
    @Schema(name = "活动结束日期")
    @Column(name = "zzag07")
    private Date zzag07;

    /**
     * 详情介绍
     */
    @Schema(name = "详情介绍")
    @Column(name = "zzag08")
    private String zzag08;

    /**
     * 成绩查询
     */
    @Schema(name = "成绩查询")
    @Column(name = "zzag09")
    private String zzag09;

    /**
     * 往期精彩
     */
    @Schema(name = "往期精彩")
    @Column(name = "zzag10")
    private String zzag10;

    /**
     * 图片
     */
    @Schema(name = "图片")
    @Size(max = 100)
    @Column(name = "zzag11", length = 100)
    private String zzag11;

    /**
     * 状态
     */
    @Schema(name = "状态")
    @Column(name = "zzag12")
    private Boolean zzag12;

    /**
     * 联系电话
     */
    @Schema(name = "联系电话")
    @Column(name = "zzag13")
    private String zzag13;

    /**
     * 排序
     */
    @Schema(name = "排序")
    @Column(name = "zzag14")
    private Integer zzag14;

    public Long getZzag01() {
        return zzag01;
    }

    public void setZzag01(Long zzag01) {
        this.zzag01 = zzag01;
    }

    public String getZzag02() {
        return zzag02;
    }

    public void setZzag02(String zzag02) {
        this.zzag02 = zzag02;
    }

    public String getZzag03() {
        return zzag03;
    }

    public void setZzag03(String zzag03) {
        this.zzag03 = zzag03;
    }

    public String getZzag04() {
        return zzag04;
    }

    public void setZzag04(String zzag04) {
        this.zzag04 = zzag04;
    }

    public String getZzag05() {
        return zzag05;
    }

    public void setZzag05(String zzag05) {
        this.zzag05 = zzag05;
    }

    public Date getZzag06() {
        return zzag06;
    }

    public void setZzag06(Date zzag06) {
        this.zzag06 = zzag06;
    }

    public Date getZzag07() {
        return zzag07;
    }

    public void setZzag07(Date zzag07) {
        this.zzag07 = zzag07;
    }

    public String getZzag08() {
        return zzag08;
    }

    public void setZzag08(String zzag08) {
        this.zzag08 = zzag08;
    }

    public String getZzag09() {
        return zzag09;
    }

    public void setZzag09(String zzag09) {
        this.zzag09 = zzag09;
    }

    public String getZzag10() {
        return zzag10;
    }

    public void setZzag10(String zzag10) {
        this.zzag10 = zzag10;
    }

    public String getZzag11() {
        return zzag11;
    }

    public void setZzag11(String zzag11) {
        this.zzag11 = zzag11;
    }

    public Boolean getZzag12() {
        return zzag12;
    }

    public void setZzag12(Boolean zzag12) {
        this.zzag12 = zzag12;
    }

    public String getZzag13() {
        return zzag13;
    }

    public void setZzag13(String zzag13) {
        this.zzag13 = zzag13;
    }

    public Integer getZzag14() {
        return zzag14;
    }

    public void setZzag14(Integer zzag14) {
        this.zzag14 = zzag14;
    }
}
