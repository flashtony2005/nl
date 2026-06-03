package com.infosys.cloud.zb.domain;

import com.infosys.cloud.common.domain.BaseEntity;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.io.Serializable;

/**
 * <p>首页图片或视频</p>
 *
 * @author: ${author}
 * @date: 2026-05-09 11:19:57
 */
@Schema(name = "首页图片或视频")
@Entity
@Table(name = "zzaa")
public class Zzaa extends BaseEntity implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键ID
     */
    @Schema(name = "主键ID")
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "zzaa01")
    private Long zzaa01;

    /**
     * 标题
     */
    @Schema(name = "标题")
    @Size(max = 100)
    @Column(name = "zzaa02", length = 100)
    private String zzaa02;

    /**
     * 类型
     */
    @Schema(name = "类型")
    @Size(max = 50)
    @Column(name = "zzaa03", length = 50)
    private String zzaa03;

    /**
     * 排序
     */
    @Schema(name = "排序")
    @Column(name = "zzaa04")
    private Integer zzaa04;

    /**
     * 图片
     */
    @Schema(name = "图片")
    @Size(max = 100)
    @Column(name = "zzaa05", length = 100)
    private String zzaa05;

    /**
     * 视频
     */
    @Schema(name = "视频")
    @Size(max = 100)
    @Column(name = "zzaa06", length = 100)
    private String zzaa06;

    /**
     * 链接
     */
    @Schema(name = "链接")
    @Size(max = 200)
    @Column(name = "zzaa07", length = 200)
    private String zzaa07;

    /**
     * 状态
     */
    @Schema(name = "状态")
    @Column(name = "zzaa08")
    private Boolean zzaa08;

    /**
     * 小程序打开方式（image，video，page）
     */
    @Schema(name = "小程序打开方式（image，video，page）")
    @Column(name = "zzaa09")
    private String zzaa09;

    public Long getZzaa01() {
        return zzaa01;
    }

    public void setZzaa01(Long zzaa01) {
        this.zzaa01 = zzaa01;
    }

    public String getZzaa02() {
        return zzaa02;
    }

    public void setZzaa02(String zzaa02) {
        this.zzaa02 = zzaa02;
    }

    public String getZzaa03() {
        return zzaa03;
    }

    public void setZzaa03(String zzaa03) {
        this.zzaa03 = zzaa03;
    }

    public Integer getZzaa04() {
        return zzaa04;
    }

    public void setZzaa04(Integer zzaa04) {
        this.zzaa04 = zzaa04;
    }

    public String getZzaa05() {
        return zzaa05;
    }

    public void setZzaa05(String zzaa05) {
        this.zzaa05 = zzaa05;
    }

    public String getZzaa06() {
        return zzaa06;
    }

    public void setZzaa06(String zzaa06) {
        this.zzaa06 = zzaa06;
    }

    public String getZzaa07() {
        return zzaa07;
    }

    public void setZzaa07(String zzaa07) {
        this.zzaa07 = zzaa07;
    }

    public Boolean getZzaa08() {
        return zzaa08;
    }

    public void setZzaa08(Boolean zzaa08) {
        this.zzaa08 = zzaa08;
    }

    public String getZzaa09() {
        return zzaa09;
    }

    public void setZzaa09(String zzaa09) {
        this.zzaa09 = zzaa09;
    }
}
