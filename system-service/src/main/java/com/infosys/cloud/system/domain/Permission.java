package com.infosys.cloud.system.domain;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.io.Serializable;
import java.util.Objects;

/**
 * <p>权限设置</p>
 *
 * @author: ${author}
 * @date: 2021-05-17 11:07:33
 */
@Schema(name = "权限设置")
@Entity
@Table(name = "permission")
public class Permission implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 权限ID
     */
    @Schema(name = "权限ID")
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    /**
     * 权限名称
     */
    @Schema(name = "权限名称")
    @Size(max = 50)
    @NotNull
    @Column(name = "name", length = 50)
    private String name;

    /**
     * 权限类型
     */
    @Schema(name = "权限类型")
    @Size(max = 20)
    @NotNull
    @Column(name = "type", length = 20)
    private String type;

    /**
     * 权限设置
     */
    @Schema(name = "权限设置")
    @Size(max = 255)
    @NotNull
    @Column(name = "config", length = 255)
    private String config;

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

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public String getConfig() {
        return config;
    }

    public void setConfig(String config) {
        this.config = config;
    }

    public Boolean getState() {
        return state;
    }

    public void setState(Boolean state) {
        this.state = state;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        Menu menu = (Menu) o;
        return getId().equals(menu.getId());
    }

    @Override
    public int hashCode() {
        return Objects.hash(getId());
    }
}
