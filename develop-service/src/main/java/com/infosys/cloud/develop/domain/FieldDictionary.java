package com.infosys.cloud.develop.domain;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.io.Serializable;

/**
 * <p>表字段数据字典配置</p>
 *
 * @author: ${author}
 * @date: 2022-03-26 09:32:17
 */
@Schema(name = "表字段数据字典配置")
@Entity
@Table(name = "field_dictionary")
public class FieldDictionary implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 编码
     */
    @Schema(name = "编码")
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Integer id;

    /**
     * 表名
     */
    @Schema(name = "表名")
    @Size(max = 50)
    @Column(name = "table_name", length = 50)
    private String tableName;

    /**
     * 字段名
     */
    @Schema(name = "字段名")
    @Size(max = 50)
    @Column(name = "field_name", length = 50)
    private String fieldName;

    /**
     * 数据字典目录
     */
    @Schema(name = "数据字典目录")
    @Size(max = 50)
    @Column(name = "dictionary_catalog", length = 50)
    private String dictionaryCatalog;

    /**
     * 数据字典url
     */
    @Schema(name = "数据字典url")
    @Size(max = 255)
    @Column(name = "url", length = 255)
    private String url;

    /**
     * 数据字典数据
     */
    @Schema(name = "数据字典数据")
    @Column(name = "data")
    private String data;

    /**
     * 数据字典名称
     */
    @Schema(name = "数据字典名称")
    @Column(name = "name")
    private String name;

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public String getTableName() {
        return tableName;
    }

    public void setTableName(String tableName) {
        this.tableName = tableName;
    }

    public String getFieldName() {
        return fieldName;
    }

    public void setFieldName(String fieldName) {
        this.fieldName = fieldName;
    }

    public String getDictionaryCatalog() {
        return dictionaryCatalog;
    }

    public void setDictionaryCatalog(String dictionaryCatalog) {
        this.dictionaryCatalog = dictionaryCatalog;
    }

    public String getUrl() {
        return url;
    }

    public void setUrl(String url) {
        this.url = url;
    }

    public String getData() {
        return data;
    }

    public void setData(String data) {
        this.data = data;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }
}
