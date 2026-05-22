package com.infosys.cloud.system.domain;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.io.Serializable;

/**
 * <p>数据字典</p>
 *
 * @author: ${author}
 * @date: 2021-05-19 10:09:00
 */
@Schema(name = "数据字典")
@Entity
@Table(name = "dictionary")
public class Dictionary implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 字典ID
     */
    @Schema(name = "字典ID")
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    /**
     * 分类代码
     */
    @Schema(name = "分类代码")
    @Size(max = 20)
    @NotNull
    @Column(name = "catalog_code", length = 20)
    private String catalogCode;

    /**
     * 分类名
     */
    @Schema(name = "分类名")
    @Size(max = 50)
    @NotNull
    @Column(name = "catalog_name", length = 50)
    private String catalogName;

    /**
     * 代码
     */
    @Schema(name = "代码")
    @Size(max = 10)
    @NotNull
    @Column(name = "code", length = 10)
    private String code;

    /**
     * 名称
     */
    @Schema(name = "名称")
    @Size(max = 100)
    @NotNull
    @Column(name = "name", length = 100)
    private String name;

    /**
     * 状态
     */
    @Schema(name = "状态")
    @NotNull
    @Column(name = "state")
    private Boolean state;

    /**
     * 保留1
     */
    @Schema(name = "保留1")
    @Size(max = 50)
    @Column(name = "hold1", length = 50)
    private String hold1;

    /**
     * 保留2
     */
    @Schema(name = "保留2")
    @Size(max = 50)
    @Column(name = "hold2", length = 50)
    private String hold2;

    /**
     * 保留3
     */
    @Schema(name = "保留3")
    @Size(max = 50)
    @Column(name = "hold3", length = 50)
    private String hold3;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getCatalogCode() {
        return catalogCode;
    }

    public void setCatalogCode(String catalogCode) {
        this.catalogCode = catalogCode;
    }

    public String getCatalogName() {
        return catalogName;
    }

    public void setCatalogName(String catalogName) {
        this.catalogName = catalogName;
    }

    public String getCode() {
        return code;
    }

    public void setCode(String code) {
        this.code = code;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public Boolean getState() {
        return state;
    }

    public void setState(Boolean state) {
        this.state = state;
    }

    public String getHold1() {
        return hold1;
    }

    public void setHold1(String hold1) {
        this.hold1 = hold1;
    }

    public String getHold2() {
        return hold2;
    }

    public void setHold2(String hold2) {
        this.hold2 = hold2;
    }

    public String getHold3() {
        return hold3;
    }

    public void setHold3(String hold3) {
        this.hold3 = hold3;
    }
}
