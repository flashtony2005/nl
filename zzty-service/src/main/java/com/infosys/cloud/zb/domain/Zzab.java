package com.infosys.cloud.zb.domain;

import com.infosys.cloud.common.domain.BaseEntity;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.io.Serializable;

/**
 * <p>课程预约</p>
 *
 * @author: ${author}
 * @date: 2026-05-11 15:59:19
 */
@Schema(name = "课程预约")
@Entity
@Table(name = "zzab")
public class Zzab extends BaseEntity implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键ID
     */
    @Schema(name = "主键ID")
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "zzab01")
    private Long zzab01;

    /**
     * 类型
     */
    @Schema(name = "类型")
    @Size(max = 50)
    @Column(name = "zzab02", length = 50)
    private String zzab02;

    /**
     * 课程类别
     */
    @Schema(name = "课程类别")
    @Size(max = 50)
    @Column(name = "zzab03", length = 50)
    private String zzab03;

    /**
     * 课程名称
     */
    @Schema(name = "课程名称")
    @Size(max = 200)
    @Column(name = "zzab04", length = 200)
    private String zzab04;

    /**
     * 适合年龄
     */
    @Schema(name = "适合年龄")
    @Size(max = 50)
    @Column(name = "zzab05", length = 50)
    private String zzab05;

    /**
     * 时间安排
     */
    @Schema(name = "时间安排")
    @Size(max = 100)
    @Column(name = "zzab06", length = 100)
    private String zzab06;

    /**
     * 规格
     */
    @Schema(name = "规格")
    @Size(max = 50)
    @Column(name = "zzab07", length = 50)
    private String zzab07;

    /**
     * 价格
     */
    @Schema(name = "价格")
    @Size(max = 50)
    @Column(name = "zzab08", length = 50)
    private String zzab08;

    /**
     * 课程介绍
     */
    @Schema(name = "课程介绍")
    @Column(name = "zzab09")
    private String zzab09;

    /**
     * 注意事项
     */
    @Schema(name = "注意事项")
    @Column(name = "zzab10")
    private String zzab10;

    /**
     * 图片
     */
    @Schema(name = "图片")
    @Size(max = 100)
    @Column(name = "zzab11", length = 100)
    private String zzab11;

    /**
     * 状态
     */
    @Schema(name = "状态")
    @Column(name = "zzab12")
    private Boolean zzab12;

    /**
     * 联系电话
     */
    @Schema(name = "联系电话")
    @Size(max = 50)
    @Column(name = "zzab13", length = 50)
    private String zzab13;

    /**
     * 是否热销
     */
    @Schema(name = "是否热销")
    @Column(name = "zzab14")
    private String zzab14;

    /**
     * 排序
     */
    @Schema(name = "排序")
    @Column(name = "zzab15")
    private Integer zzab15;

    public Long getZzab01() {
        return zzab01;
    }

    public void setZzab01(Long zzab01) {
        this.zzab01 = zzab01;
    }

    public String getZzab02() {
        return zzab02;
    }

    public void setZzab02(String zzab02) {
        this.zzab02 = zzab02;
    }

    public String getZzab03() {
        return zzab03;
    }

    public void setZzab03(String zzab03) {
        this.zzab03 = zzab03;
    }

    public String getZzab04() {
        return zzab04;
    }

    public void setZzab04(String zzab04) {
        this.zzab04 = zzab04;
    }

    public String getZzab05() {
        return zzab05;
    }

    public void setZzab05(String zzab05) {
        this.zzab05 = zzab05;
    }

    public String getZzab06() {
        return zzab06;
    }

    public void setZzab06(String zzab06) {
        this.zzab06 = zzab06;
    }

    public String getZzab07() {
        return zzab07;
    }

    public void setZzab07(String zzab07) {
        this.zzab07 = zzab07;
    }

    public String getZzab08() {
        return zzab08;
    }

    public void setZzab08(String zzab08) {
        this.zzab08 = zzab08;
    }

    public String getZzab09() {
        return zzab09;
    }

    public void setZzab09(String zzab09) {
        this.zzab09 = zzab09;
    }

    public String getZzab10() {
        return zzab10;
    }

    public void setZzab10(String zzab10) {
        this.zzab10 = zzab10;
    }

    public String getZzab11() {
        return zzab11;
    }

    public void setZzab11(String zzab11) {
        this.zzab11 = zzab11;
    }

    public Boolean getZzab12() {
        return zzab12;
    }

    public void setZzab12(Boolean zzab12) {
        this.zzab12 = zzab12;
    }

    public String getZzab13() {
        return zzab13;
    }

    public void setZzab13(String zzab13) {
        this.zzab13 = zzab13;
    }

    public String getZzab14() {
        return zzab14;
    }

    public void setZzab14(String zzab14) {
        this.zzab14 = zzab14;
    }

    public Integer getZzab15() {
        return zzab15;
    }

    public void setZzab15(Integer zzab15) {
        this.zzab15 = zzab15;
    }
}
