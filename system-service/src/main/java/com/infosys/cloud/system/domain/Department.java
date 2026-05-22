package com.infosys.cloud.system.domain;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.io.Serializable;

/**
 * <p>部门信息</p>
 *
 * @author: ${author}
 * @date: 2021-06-17 10:46:04
 */
@Schema(name = "部门信息")
@Entity
@Table(name = "department")
public class Department implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 部门编号
     */
    @Schema(name = "部门编号")
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    /**
     * 部门名称
     */
    @Schema(name = "部门名称")
    @Size(max = 100)
    @NotNull
    @Column(name = "name", length = 100)
    private String name;

    /**
     * 部门简称
     */
    @Schema(name = "部门简称")
    @Size(max = 50)
    @Column(name = "short_name", length = 50)
    private String shortName;

    /**
     * 所属企业
     */
    @Schema(name = "所属企业")
    @Column(name = "enterprise")
    private Long enterprise;

    /**
     * 部门类型
     */
    @Schema(name = "部门类型")
    @Column(name = "type")
    private Integer type;

    /**
     * 上级部门
     */
    @Schema(name = "上级部门")
    @Column(name = "parent_department")
    private Long parentDepartment;

    /**
     * 负责人
     */
    @Schema(name = "负责人")
    @Size(max = 50)
    @Column(name = "leader", length = 50)
    private String leader;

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

    public Long getEnterprise() {
        return enterprise;
    }

    public void setEnterprise(Long enterprise) {
        this.enterprise = enterprise;
    }

    public Integer getType() {
        return type;
    }

    public void setType(Integer type) {
        this.type = type;
    }

    public Long getParentDepartment() {
        return parentDepartment;
    }

    public void setParentDepartment(Long parentDepartment) {
        this.parentDepartment = parentDepartment;
    }

    public String getLeader() {
        return leader;
    }

    public void setLeader(String leader) {
        this.leader = leader;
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
