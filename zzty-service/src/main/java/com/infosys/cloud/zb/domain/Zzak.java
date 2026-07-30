package com.infosys.cloud.zb.domain;

import com.infosys.cloud.common.domain.BaseEntity;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import jakarta.validation.constraints.Size;
import java.io.Serializable;

/**
 * <p>视频号教学</p>
 *
 * @author: ${author}
 * @date: 2026-05-11 16:55:44
 */
@Schema(name = "视频号教学")
@Entity
@Table(name = "zzak")
public class Zzak extends BaseEntity implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键ID
     */
    @Schema(name = "主键ID")
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "zzak01")
    private Long zzak01;

    /**
     * 联系方式
     */
    @Schema(name = "联系方式")
    @Size(max = 100)
    @Column(name = "zzak02", length = 100)
    private String zzak02;

    /**
     * 相关介绍
     */
    @Schema(name = "相关介绍")
    @Size(max = 200)
    @Column(name = "zzak03", length = 200)
    private String zzak03;

    /**
     * 详情介绍
     */
    @Schema(name = "详情介绍")
    @Column(name = "zzak04")
    private String zzak04;

    /**
     * 图片
     */
    @Schema(name = "图片")
    @Column(name = "zzak05")
    private String zzak05;

    /**
     * 标题
     */
    @Schema(name = "标题")
    @Column(name = "zzak06")
    private String zzak06;

    /**
     * 视频号feed-token
     */
    @Schema(name = "视频号feed-token")
    @Column(name = "zzak07")
    private String zzak07;

    /**
     * 状态
     */
    @Schema(name = "状态")
    @Column(name = "zzak08")
    private Boolean zzak08;

    /**
     * 排序
     */
    @Schema(name = "排序")
    @Column(name = "zzak09")
    private Integer zzak09;

    public Long getZzak01() {
        return zzak01;
    }

    public void setZzak01(Long zzak01) {
        this.zzak01 = zzak01;
    }

    public String getZzak02() {
        return zzak02;
    }

    public void setZzak02(String zzak02) {
        this.zzak02 = zzak02;
    }

    public String getZzak03() {
        return zzak03;
    }

    public void setZzak03(String zzak03) {
        this.zzak03 = zzak03;
    }

    public String getZzak04() {
        return zzak04;
    }

    public void setZzak04(String zzak04) {
        this.zzak04 = zzak04;
    }

    public String getZzak05() {
        return zzak05;
    }

    public void setZzak05(String zzak05) {
        this.zzak05 = zzak05;
    }

    public String getZzak06() {
        return zzak06;
    }

    public void setZzak06(String zzak06) {
        this.zzak06 = zzak06;
    }

    public String getZzak07() {
        return zzak07;
    }

    public void setZzak07(String zzak07) {
        this.zzak07 = zzak07;
    }

    public Boolean getZzak08() {
        return zzak08;
    }

    public void setZzak08(Boolean zzak08) {
        this.zzak08 = zzak08;
    }

    public Integer getZzak09() {
        return zzak09;
    }

    public void setZzak09(Integer zzak09) {
        this.zzak09 = zzak09;
    }
}
