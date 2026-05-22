package com.infosys.cloud.common.bean;

import java.io.Serializable;

/**
 * <p>企业信息</p>
 *
 * @author: ${author}
 * @date: 2021-06-17 10:46:04
 */
public class Enterprise implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 企业编号
     */
    private Long id;
    /**
     * 企业名称
     */
    private String name;
    /**
     * 企业简称
     */
    private String shortName;
    /**
     * 企业类型
     */
    private String type;
    /**
     * 法人代表
     */
    private String legal;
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
