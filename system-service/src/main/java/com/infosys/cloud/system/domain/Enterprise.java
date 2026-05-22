package com.infosys.cloud.system.domain;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.io.Serializable;

/**
 * <p>企业信息</p>
 *
 * @author: ${author}
 * @date: 2021-06-17 10:46:04
 */
@Schema(name = "企业信息")
@Entity
@Table(name = "enterprise")
public class Enterprise implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 企业编号
     */
    @Schema(name = "企业编号")
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    /**
     * 企业名称
     */
    @Schema(name = "企业名称")
    @Size(max = 100)
    @NotNull
    @Column(name = "name", length = 100)
    private String name;

    /**
     * 企业简称
     */
    @Schema(name = "企业简称")
    @Size(max = 50)
    @Column(name = "short_name", length = 50)
    private String shortName;

    /**
     * 企业类型
     */
    @Schema(name = "企业类型")
    @Size(max = 20)
    @Column(name = "type", length = 20)
    private String type;

    /**
     * 法人代表
     */
    @Schema(name = "法人代表")
    @Size(max = 50)
    @Column(name = "legal", length = 50)
    private String legal;

    /**
     * 联系电话
     */
    @Schema(name = "联系电话")
    @Size(max = 100)
    @Column(name = "contact", length = 100)
    private String contact;

    /**
     * 状态
     */
    @Schema(name = "状态")
    @NotNull
    @Column(name = "state")
    private Boolean state;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getShortName() {
        return shortName;
    }

    public void setShortName(String shortName) {
        this.shortName = shortName;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public String getLegal() {
        return legal;
    }

    public void setLegal(String legal) {
        this.legal = legal;
    }

    public String getContact() {
        return contact;
    }

    public void setContact(String contact) {
        this.contact = contact;
    }

    public Boolean getState() {
        return state;
    }

    public void setState(Boolean state) {
        this.state = state;
    }
}
