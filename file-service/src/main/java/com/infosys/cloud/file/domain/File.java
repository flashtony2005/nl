package com.infosys.cloud.file.domain;

import com.infosys.cloud.common.domain.AbstractAuditingEntity;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.io.Serializable;

/**
 * <p>附件信息</p>
 *
 * @author: zyj
 * @date: 2020-12-29 09:28:10
 */
@Schema(name = "附件信息")
@Entity
@Table(name = "file")
public class File extends AbstractAuditingEntity implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 文件id
     */
    @Schema(name = "文件id")
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    /**
     * 主表名
     */
    @Schema(name = "主表名")
    @Size(max = 255)
    @NotNull
    @Column(name = "table_name", length = 255)
    private String tableName;

    /**
     * 主表ID
     */
    @Schema(name = "主表ID")
    @Column(name = "table_id", length = 255)
    private String tableId;

    /**
     * 附件名
     */
    @Schema(name = "附件名")
    @Column(name = "name", length = 255)
    private String name;

    /**
     * 排序
     */
    @Schema(name = "排序")
    @Column(name = "sort")
    private Integer sort;

    /**
     * 存储文件名
     */
    @Schema(name = "存储文件名")
    @Size(max = 255)
    @NotNull
    @Column(name = "store_name", length = 255)
    private String storeName;

    /**
     * 文件名
     */
    @Schema(name = "文件名")
    @Size(max = 255)
    @NotNull
    @Column(name = "file_name", length = 255)
    private String fileName;

    /**
     * MIME类型
     */
    @Schema(name = "MIME类型")
    @Size(max = 255)
    @Column(name = "mimetype", length = 255)
    private String mimeType;

    /**
     * 分类
     */
    @Schema(name = "分类")
    @Size(max = 255)
    @Column(name = "type", length = 255)
    private String type;

    /**
     * 备注
     */
    @Schema(name = "备注")
    @Column(name = "memo")
    private String memo;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getTableName() {
        return tableName;
    }

    public void setTableName(String tableName) {
        this.tableName = tableName;
    }

    public String getTableId() {
        return tableId;
    }

    public void setTableId(String tableId) {
        this.tableId = tableId;
    }

    public Integer getSort() {
        return sort;
    }

    public void setSort(Integer sort) {
        this.sort = sort;
    }

    public String getStoreName() {
        return storeName;
    }

    public void setStoreName(String storeName) {
        this.storeName = storeName;
    }

    public String getFileName() {
        return fileName;
    }

    public void setFileName(String fileName) {
        this.fileName = fileName;
    }

    public String getMimeType() {
        return mimeType;
    }

    public void setMimeType(String mimeType) {
        this.mimeType = mimeType;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public String getMemo() {
        return memo;
    }

    public void setMemo(String memo) {
        this.memo = memo;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    @Transient
    public String getUrl() {
        return "/file/download/" + storeName;
    }
}
