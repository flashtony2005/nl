package com.infosys.cloud.zb.domain;

import com.infosys.cloud.common.domain.BaseEntity;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.io.Serializable;

/**
 * <p>场地预约</p>
 *
 * @author: ${author}
 * @date: 2026-05-11 16:55:44
 */
@Schema(name = "场地预约")
@Entity
@Table(name = "zzah")
public class Zzah extends BaseEntity implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键ID
     */
    @Schema(name = "主键ID")
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "zzah01")
    private Long zzah01;

    /**
     * 标题
     */
    @Schema(name = "标题")
    @Size(max = 100)
    @Column(name = "zzah02", length = 100)
    private String zzah02;

    /**
     * 坐标x
     */
    @Schema(name = "坐标x")
    @Size(max = 50)
    @Column(name = "zzah03", length = 50)
    private String zzah03;

    /**
     * 坐标y
     */
    @Schema(name = "坐标y")
    @Size(max = 50)
    @Column(name = "zzah04", length = 50)
    private String zzah04;

    /**
     * 地址
     */
    @Schema(name = "地址")
    @Size(max = 200)
    @Column(name = "zzah05", length = 200)
    private String zzah05;

    /**
     * 内容
     */
    @Schema(name = "内容")
    @Column(name = "zzah06")
    private String zzah06;

    /**
     * 开放时间
     */
    @Schema(name = "开放时间")
    @Size(max = 100)
    @Column(name = "zzah07", length = 100)
    private String zzah07;

    /**
     * 场地介绍
     */
    @Schema(name = "场地介绍")
    @Column(name = "zzah08")
    private String zzah08;

    /**
     * 收费标准
     */
    @Schema(name = "收费标准")
    @Column(name = "zzah09")
    private String zzah09;

    /**
     * 注意事项
     */
    @Schema(name = "注意事项")
    @Column(name = "zzah10")
    private String zzah10;

    /**
     * 图片
     */
    @Schema(name = "图片")
    @Size(max = 100)
    @Column(name = "zzah11", length = 100)
    private String zzah11;

    /**
     * 状态
     */
    @Schema(name = "状态")
    @Column(name = "zzah12")
    private Boolean zzah12;

    /**
     * 联系电话
     */
    @Schema(name = "联系电话")
    @Size(max = 100)
    @Column(name = "zzah13", length = 100)
    private String zzah13;

    /**
     * 类型
     */
    @Schema(name = "类型")
    @Size(max = 50)
    @Column(name = "zzah14", length = 50)
    private String zzah14;

    /**
     * 排序
     */
    @Schema(name = "排序")
    @Column(name = "zzah15")
    private Integer zzah15;

    public Long getZzah01() {
        return zzah01;
    }

    public void setZzah01(Long zzah01) {
        this.zzah01 = zzah01;
    }

    public String getZzah02() {
        return zzah02;
    }

    public void setZzah02(String zzah02) {
        this.zzah02 = zzah02;
    }

    public String getZzah03() {
        return zzah03;
    }

    public void setZzah03(String zzah03) {
        this.zzah03 = zzah03;
    }

    public String getZzah04() {
        return zzah04;
    }

    public void setZzah04(String zzah04) {
        this.zzah04 = zzah04;
    }

    public String getZzah05() {
        return zzah05;
    }

    public void setZzah05(String zzah05) {
        this.zzah05 = zzah05;
    }

    public String getZzah06() {
        return zzah06;
    }

    public void setZzah06(String zzah06) {
        this.zzah06 = zzah06;
    }

    public String getZzah07() {
        return zzah07;
    }

    public void setZzah07(String zzah07) {
        this.zzah07 = zzah07;
    }

    public String getZzah08() {
        return zzah08;
    }

    public void setZzah08(String zzah08) {
        this.zzah08 = zzah08;
    }

    public String getZzah09() {
        return zzah09;
    }

    public void setZzah09(String zzah09) {
        this.zzah09 = zzah09;
    }

    public String getZzah10() {
        return zzah10;
    }

    public void setZzah10(String zzah10) {
        this.zzah10 = zzah10;
    }

    public String getZzah11() {
        return zzah11;
    }

    public void setZzah11(String zzah11) {
        this.zzah11 = zzah11;
    }

    public Boolean getZzah12() {
        return zzah12;
    }

    public void setZzah12(Boolean zzah12) {
        this.zzah12 = zzah12;
    }

    public String getZzah13() {
        return zzah13;
    }

    public void setZzah13(String zzah13) {
        this.zzah13 = zzah13;
    }

    public String getZzah14() {
        return zzah14;
    }

    public void setZzah14(String zzah14) {
        this.zzah14 = zzah14;
    }

    public Integer getZzah15() {
        return zzah15;
    }

    public void setZzah15(Integer zzah15) {
        this.zzah15 = zzah15;
    }
}
