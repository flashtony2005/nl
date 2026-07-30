package com.infosys.cloud.zb.domain;

import com.infosys.cloud.common.domain.BaseEntity;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.io.Serializable;
import java.util.Date;

/**
 * <p>找搭子</p>
 *
 * @author: ${author}
 * @date: 2026-05-11 16:55:44
 */
@Schema(name = "找搭子")
@Entity
@Table(name = "zzae")
public class Zzae extends BaseEntity implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键ID
     */
    @Schema(name = "主键ID")
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "zzae01")
    private Long zzae01;

    /**
     * 运动类型
     */
    @Schema(name = "运动类型")
    @Size(max = 50)
    @Column(name = "zzae02", length = 50)
    private String zzae02;

    /**
     * 标题
     */
    @Schema(name = "标题")
    @Size(max = 100)
    @Column(name = "zzae03", length = 100)
    private String zzae03;

    /**
     * 内容
     */
    @Schema(name = "内容")
    @Size(max = 200)
    @Column(name = "zzae04", length = 200)
    private String zzae04;

    /**
     * 坐标x
     */
    @Schema(name = "坐标x")
    @Size(max = 50)
    @Column(name = "zzae05", length = 50)
    private String zzae05;

    /**
     * 坐标y
     */
    @Schema(name = "坐标y")
    @Size(max = 50)
    @Column(name = "zzae06", length = 50)
    private String zzae06;

    /**
     * 地址
     */
    @Schema(name = "地址")
    @Size(max = 200)
    @Column(name = "zzae07", length = 200)
    private String zzae07;

    /**
     * 时间
     */
    @Schema(name = "时间")
    @Column(name = "zzae08")
    private Date zzae08;

    /**
     * 人数
     */
    @Schema(name = "人数")
    @Size(max = 50)
    @Column(name = "zzae09", length = 50)
    private String zzae09;

    /**
     * 运动水平
     */
    @Schema(name = "运动水平")
    @Size(max = 50)
    @Column(name = "zzae10", length = 50)
    private String zzae10;

    /**
     * 注意事项
     */
    @Schema(name = "注意事项")
    @Column(name = "zzae11")
    private String zzae11;

    /**
     * 图片
     */
    @Schema(name = "图片")
    @Size(max = 100)
    @Column(name = "zzae12", length = 100)
    private String zzae12;

    /**
     * 状态
     */
    @Schema(name = "状态")
    @Column(name = "zzae13")
    private Boolean zzae13;

    /**
     * 活动链接
     */
    @Schema(name = "活动链接")
    @Size(max = 255)
    @Column(name = "zzae14", length = 25)
    private String zzae14;

    /**
     * 联系电话
     */
    @Schema(name = "联系电话")
    @Size(max = 50)
    @Column(name = "zzae15", length = 50)
    private String zzae15;

    /**
     * 排序
     */
    @Schema(name = "排序")
    @Column(name = "zzae16")
    private Integer zzae16;

    public Long getZzae01() {
        return zzae01;
    }

    public void setZzae01(Long zzae01) {
        this.zzae01 = zzae01;
    }

    public String getZzae02() {
        return zzae02;
    }

    public void setZzae02(String zzae02) {
        this.zzae02 = zzae02;
    }

    public String getZzae03() {
        return zzae03;
    }

    public void setZzae03(String zzae03) {
        this.zzae03 = zzae03;
    }

    public String getZzae04() {
        return zzae04;
    }

    public void setZzae04(String zzae04) {
        this.zzae04 = zzae04;
    }

    public String getZzae05() {
        return zzae05;
    }

    public void setZzae05(String zzae05) {
        this.zzae05 = zzae05;
    }

    public String getZzae06() {
        return zzae06;
    }

    public void setZzae06(String zzae06) {
        this.zzae06 = zzae06;
    }

    public String getZzae07() {
        return zzae07;
    }

    public void setZzae07(String zzae07) {
        this.zzae07 = zzae07;
    }

    public Date getZzae08() {
        return zzae08;
    }

    public void setZzae08(Date zzae08) {
        this.zzae08 = zzae08;
    }

    public String getZzae09() {
        return zzae09;
    }

    public void setZzae09(String zzae09) {
        this.zzae09 = zzae09;
    }

    public String getZzae10() {
        return zzae10;
    }

    public void setZzae10(String zzae10) {
        this.zzae10 = zzae10;
    }

    public String getZzae11() {
        return zzae11;
    }

    public void setZzae11(String zzae11) {
        this.zzae11 = zzae11;
    }

    public String getZzae12() {
        return zzae12;
    }

    public void setZzae12(String zzae12) {
        this.zzae12 = zzae12;
    }

    public Boolean getZzae13() {
        return zzae13;
    }

    public void setZzae13(Boolean zzae13) {
        this.zzae13 = zzae13;
    }

    public String getZzae14() {
        return zzae14;
    }

    public void setZzae14(String zzae14) {
        this.zzae14 = zzae14;
    }

    public String getZzae15() {
        return zzae15;
    }

    public void setZzae15(String zzae15) {
        this.zzae15 = zzae15;
    }

    public Integer getZzae16() {
        return zzae16;
    }

    public void setZzae16(Integer zzae16) {
        this.zzae16 = zzae16;
    }
}
