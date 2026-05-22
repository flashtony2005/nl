package com.infosys.cloud.common.bean;

import java.io.Serializable;

/**
 * <p>部门信息</p>
 *
 * @author: ${author}
 * @date: 2021-06-17 10:46:04
 */
public class Department implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 部门编号
     */
    private Long id;
    /**
     * 部门名称
     */
    private String name;
    /**
     * 部门简称
     */
    private String shortName;
    /**
     * 所属企业
     */
    private Long enterprise;
    /**
     * 部门类型
     */
    private Integer type;
    /**
     * 上级部门
     */
    private Long parentDepartment;
    /**
     * 负责人
     */
    private String leader;
    /**
     * 联系电话
     */
    private String contact;
    /**
     * 状态
     */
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
