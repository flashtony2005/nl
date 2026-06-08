package com.infosys.cloud.zb.domain;

import com.infosys.cloud.common.domain.BaseEntity;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.io.Serializable;

/**
 * <p>体育用品</p>
 *
 * @author: ${author}
 * @date: 2026-05-11 16:55:44
 */
@Schema(name = "体育用品")
@Entity
@Table(name = "zzaf")
public class Zzaf extends BaseEntity implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键ID
     */
    @Schema(name = "主键ID")
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "zzaf01")
    private Long zzaf01;

    /**
     * 联系方式
     */
    @Schema(name = "联系方式")
    @Size(max = 100)
    @Column(name = "zzaf02", length = 100)
    private String zzaf02;

    /**
     * 相关介绍
     */
    @Schema(name = "相关介绍")
    @Size(max = 200)
    @Column(name = "zzaf03", length = 200)
    private String zzaf03;

    /**
     * 详情介绍
     */
    @Schema(name = "详情介绍")
    @Column(name = "zzaf04")
    private String zzaf04;

    /**
     * 图片
     */
    @Schema(name = "图片")
    @Column(name = "zzaf05")
    private String zzaf05;

    /**
     * 标题
     */
    @Schema(name = "标题")
    @Column(name = "zzaf06")
    private String zzaf06;

    /**
     * 淘宝链接
     */
    @Schema(name = "淘宝链接")
    @Column(name = "zzaf07")
    private String zzaf07;

    public Long getZzaf01() {
        return zzaf01;
    }

    public void setZzaf01(Long zzaf01) {
        this.zzaf01 = zzaf01;
    }

    public String getZzaf02() {
        return zzaf02;
    }

    public void setZzaf02(String zzaf02) {
        this.zzaf02 = zzaf02;
    }

    public String getZzaf03() {
        return zzaf03;
    }

    public void setZzaf03(String zzaf03) {
        this.zzaf03 = zzaf03;
    }

    public String getZzaf04() {
        return zzaf04;
    }

    public void setZzaf04(String zzaf04) {
        this.zzaf04 = zzaf04;
    }

    public String getZzaf05() {
        return zzaf05;
    }

    public void setZzaf05(String zzaf05) {
        this.zzaf05 = zzaf05;
    }

    public String getZzaf06() {
        return zzaf06;
    }

    public void setZzaf06(String zzaf06) {
        this.zzaf06 = zzaf06;
    }

    public String getZzaf07() {
        return zzaf07;
    }

    public void setZzaf07(String zzaf07) {
        this.zzaf07 = zzaf07;
    }
}
