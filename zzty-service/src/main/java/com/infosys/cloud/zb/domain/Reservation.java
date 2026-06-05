package com.infosys.cloud.zb.domain;

import com.infosys.app.file.web.rest.vm.FileUploadSupport;
import com.infosys.cloud.common.domain.BaseEntity;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.io.Serializable;
import java.util.Date;

/**
 * <p>预定表</p>
 *
 * @author: ${author}
 * @date: 2023-11-04 09:02:28
 */
@Schema(name = "预定表")
@Entity
@Table(name = "reservation")
public class Reservation extends FileUploadSupport implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键ID
     */
    @Schema(name = "主键ID")
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    /**
     * 标题
     */
    @Schema(name = "标题")
    @Size(max = 256)
    @Column(name = "title", length = 256)
    private String title;

    /**
     * 子标题
     */
    @Schema(name = "子标题")
    @Size(max = 256)
    @Column(name = "subtitle", length = 256)
    private String subtitle;

    /**
     * 缩略图
     */
    @Schema(name = "缩略图")
    @Size(max = 255)
    @Column(name = "thumbnail", length = 255)
    private String thumbnail;

    /**
     * 内容
     */
    @Schema(name = "内容")
    @Column(name = "content")
    private String content;

    /**
     * 周期
     */
    @Schema(name = "周期")
    @Size(max = 250)
    @Column(name = "type", length = 250)
    private String type;

    /**
     * 开始时间
     */
    @Schema(name = "开始时间")
    @Column(name = "starttime")
    private Date starttime;

    /**
     * 结束时间
     */
    @Schema(name = "结束时间")
    @Column(name = "endtime")
    private Date endtime;

    /**
     * 创建日期
     */
    @Schema(name = "创建日期")
    @Column(name = "created")
    private Date created;

    /**
     * 最后更新日期
     */
    @Schema(name = "最后更新日期")
    @Column(name = "modified")
    private Date modified;

    /**
     * 备注信息
     */
    @Schema(name = "备注信息")
    @Column(name = "remarks")
    private String remarks;

    /**
     * 状态
     */
    @Schema(name = "状态")
    @Column(name = "state")
    private Integer state;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getSubtitle() {
        return subtitle;
    }

    public void setSubtitle(String subtitle) {
        this.subtitle = subtitle;
    }

    public String getThumbnail() {
        return thumbnail;
    }

    public void setThumbnail(String thumbnail) {
        this.thumbnail = thumbnail;
    }

    public String getContent() {
        return content;
    }

    public void setContent(String content) {
        this.content = content;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public Date getStarttime() {
        return starttime;
    }

    public void setStarttime(Date starttime) {
        this.starttime = starttime;
    }

    public Date getEndtime() {
        return endtime;
    }

    public void setEndtime(Date endtime) {
        this.endtime = endtime;
    }

    public Date getCreated() {
        return created;
    }

    public void setCreated(Date created) {
        this.created = created;
    }

    public Date getModified() {
        return modified;
    }

    public void setModified(Date modified) {
        this.modified = modified;
    }

    public String getRemarks() {
        return remarks;
    }

    public void setRemarks(String remarks) {
        this.remarks = remarks;
    }

    public Integer getState() {
        return state;
    }

    public void setState(Integer state) {
        this.state = state;
    }
}
