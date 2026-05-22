package com.infosys.cloud.system.domain;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.io.Serializable;
import java.util.Objects;

/**
 * <p>系统菜单</p>
 *
 * @author: ${author}
 * @date: 2021-05-17 11:07:33
 */
@Schema(name = "系统菜单")
@Entity
@Table(name = "menu")
public class Menu implements Serializable, Comparable<Menu> {

    private static final long serialVersionUID = 1L;

    /**
     * id
     */
    @Schema(name = "id")
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Integer id;

    /**
     * 标题
     */
    @Schema(name = "标题")
    @Size(max = 50)
    @NotNull
    @Column(name = "text", length = 50)
    private String text;

    /**
     * 链接
     */
    @Schema(name = "链接")
    @Size(max = 255)
    @Column(name = "url", length = 255)
    private String url;

    /**
     * 图标
     */
    @Schema(name = "图标")
    @Size(max = 50)
    @Column(name = "icon", length = 50)
    private String icon;

    /**
     * 排序
     */
    @Schema(name = "排序")
    @Column(name = "sort")
    private Integer sort;

    /**
     * 父菜单
     */
    @Schema(name = "父菜单")
    @Column(name = "parent_id")
    private Integer parentId;

    /**
     * 所属子系统
     */
    @Schema(name = "所属子系统")
    @Column(name = "system_id")
    private Integer systemId;

    /**
     * 状态
     */
    @Schema(name = "状态")
    @NotNull
    @Column(name = "state")
    private Boolean state;

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public String getText() {
        return text;
    }

    public void setText(String text) {
        this.text = text;
    }

    public String getUrl() {
        return url;
    }

    public void setUrl(String url) {
        this.url = url;
    }

    public String getIcon() {
        return icon;
    }

    public void setIcon(String icon) {
        this.icon = icon;
    }

    public Integer getSort() {
        return sort;
    }

    public void setSort(Integer sort) {
        this.sort = sort;
    }

    public Integer getParentId() {
        return parentId;
    }

    public void setParentId(Integer parentId) {
        this.parentId = parentId;
    }

    public Integer getSystemId() {
        return systemId;
    }

    public void setSystemId(Integer systemId) {
        this.systemId = systemId;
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

    @Override
    public int compareTo(Menu o) {
        if (this.getSort() > o.getSort()) return 1; else if (this.getSort() < o.getSort()) return -1;
        return 0;
    }
}
