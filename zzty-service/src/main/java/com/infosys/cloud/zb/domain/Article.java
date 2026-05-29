package com.infosys.cloud.zb.domain;

import com.infosys.cloud.common.domain.BaseEntity;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.io.Serializable;
import java.util.Date;
import java.util.HashSet;
import java.util.Set;
import org.hibernate.annotations.BatchSize;

/**
 * <p>文章表</p>
 *
 * @author: ${author}
 * @date: 2023-07-04 15:57:08
 */
@Schema(name = "文章表")
@Entity
@Table(name = "article")
public class Article extends BaseEntity implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键ID
     */
    @Schema(name = "主键ID")
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Integer id;

    /**
     * 子版本的文章id
     */
    @Schema(name = "子版本的文章id")
    @Column(name = "pid")
    private Integer pid;

    /**
     * slug
     */
    @Schema(name = "slug")
    @Size(max = 128)
    @Column(name = "slug", length = 128)
    private String slug;

    /**
     * 标题
     */
    @Schema(name = "标题")
    @Size(max = 256)
    @Column(name = "title", length = 256)
    private String title;

    /**
     * 内容
     */
    @Schema(name = "内容")
    @Column(name = "content")
    private String content;

    /**
     * 编辑模式，默认为html，其他可选项包括html，markdown ..
     */
    @Schema(name = "编辑模式，默认为html，其他可选项包括html，markdown ..")
    @Size(max = 32)
    @Column(name = "edit_mode", length = 32)
    private String editMode;

    /**
     * 摘要
     */
    @Schema(name = "摘要")
    @Column(name = "summary")
    private String summary;

    /**
     * 连接到(常用于谋文章只是一个连接)
     */
    @Schema(name = "连接到(常用于谋文章只是一个连接)")
    @Size(max = 512)
    @Column(name = "link_to", length = 512)
    private String linkTo;

    /**
     * 缩略图
     */
    @Schema(name = "缩略图")
    @Size(max = 512)
    @Column(name = "thumbnail", length = 512)
    private String thumbnail;

    /**
     * 样式
     */
    @Schema(name = "样式")
    @Size(max = 32)
    @Column(name = "style", length = 32)
    private String style;

    /**
     * 用户ID
     */
    @Schema(name = "用户ID")
    @Column(name = "user_id")
    private Integer userId;

    /**
     * 排序编号
     */
    @Schema(name = "排序编号")
    @Column(name = "order_number")
    private Integer orderNumber;

    /**
     * 状态
     */
    @Schema(name = "状态")
    @Size(max = 32)
    @Column(name = "status", length = 32)
    private String status;

    /**
     * 评论状态，默认允许评论
     */
    @Schema(name = "评论状态，默认允许评论")
    @Column(name = "comment_status")
    private Integer commentStatus;

    /**
     * 评论总数
     */
    @Schema(name = "评论总数")
    @Column(name = "comment_count")
    private Integer commentCount;

    /**
     * 最后评论时间
     */
    @Schema(name = "最后评论时间")
    @Column(name = "comment_time")
    private Date commentTime;

    /**
     * 访问量
     */
    @Schema(name = "访问量")
    @Column(name = "view_count")
    private Integer viewCount;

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
     * 标识，通常用于对某几篇文章进行标识，从而实现单独查询
     */
    @Schema(name = "标识，通常用于对某几篇文章进行标识，从而实现单独查询")
    @Size(max = 256)
    @Column(name = "flag", length = 256)
    private String flag;

    /**
     * SEO关键字
     */
    @Schema(name = "SEO关键字")
    @Size(max = 512)
    @Column(name = "meta_keywords", length = 512)
    private String metaKeywords;

    /**
     * SEO描述信息
     */
    @Schema(name = "SEO描述信息")
    @Size(max = 512)
    @Column(name = "meta_description", length = 512)
    private String metaDescription;

    /**
     * 备注信息
     */
    @Schema(name = "备注信息")
    @Column(name = "remarks")
    private String remarks;

    /**
     * 小程序打开方式（image，video，page）
     */
    @Schema(name = "小程序打开方式（image，video，page）")
    @Column(name = "mini_open_type")
    private String miniOpenType;

    /**
     * 小程序跳转页面
     */
    @Schema(name = "小程序跳转页面")
    @Column(name = "mini_path")
    private String miniPath;

    /**
     * 视频地址
     */
    @Schema(name = "视频地址")
    @Column(name = "video_url")
    private String videoUrl;

    @ManyToMany
    @JoinTable(
        name = "article_category_mapping",
        joinColumns = { @JoinColumn(name = "article_id", referencedColumnName = "id") },
        inverseJoinColumns = { @JoinColumn(name = "category_id", referencedColumnName = "id") }
    )
    @BatchSize(size = 20)
    private Set<ArticleCategory> articleCategorys = new HashSet<>();

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public Integer getPid() {
        return pid;
    }

    public void setPid(Integer pid) {
        this.pid = pid;
    }

    public String getSlug() {
        return slug;
    }

    public void setSlug(String slug) {
        this.slug = slug;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getContent() {
        return content;
    }

    public void setContent(String content) {
        this.content = content;
    }

    public String getEditMode() {
        return editMode;
    }

    public void setEditMode(String editMode) {
        this.editMode = editMode;
    }

    public String getSummary() {
        return summary;
    }

    public void setSummary(String summary) {
        this.summary = summary;
    }

    public String getLinkTo() {
        return linkTo;
    }

    public void setLinkTo(String linkTo) {
        this.linkTo = linkTo;
    }

    public String getThumbnail() {
        return thumbnail;
    }

    public void setThumbnail(String thumbnail) {
        this.thumbnail = thumbnail;
    }

    public String getStyle() {
        return style;
    }

    public void setStyle(String style) {
        this.style = style;
    }

    public Integer getUserId() {
        return userId;
    }

    public void setUserId(Integer userId) {
        this.userId = userId;
    }

    public Integer getOrderNumber() {
        return orderNumber;
    }

    public void setOrderNumber(Integer orderNumber) {
        this.orderNumber = orderNumber;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public Integer getCommentStatus() {
        return commentStatus;
    }

    public void setCommentStatus(Integer commentStatus) {
        this.commentStatus = commentStatus;
    }

    public Integer getCommentCount() {
        return commentCount;
    }

    public void setCommentCount(Integer commentCount) {
        this.commentCount = commentCount;
    }

    public Date getCommentTime() {
        return commentTime;
    }

    public void setCommentTime(Date commentTime) {
        this.commentTime = commentTime;
    }

    public Integer getViewCount() {
        return viewCount;
    }

    public void setViewCount(Integer viewCount) {
        this.viewCount = viewCount;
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

    public String getFlag() {
        return flag;
    }

    public void setFlag(String flag) {
        this.flag = flag;
    }

    public String getMetaKeywords() {
        return metaKeywords;
    }

    public void setMetaKeywords(String metaKeywords) {
        this.metaKeywords = metaKeywords;
    }

    public String getMetaDescription() {
        return metaDescription;
    }

    public void setMetaDescription(String metaDescription) {
        this.metaDescription = metaDescription;
    }

    public String getRemarks() {
        return remarks;
    }

    public void setRemarks(String remarks) {
        this.remarks = remarks;
    }

    public Set<ArticleCategory> getArticleCategorys() {
        return articleCategorys;
    }

    public void setArticleCategorys(Set<ArticleCategory> articleCategorys) {
        this.articleCategorys = articleCategorys;
    }

    public String getMiniOpenType() {
        return miniOpenType;
    }

    public void setMiniOpenType(String miniOpenType) {
        this.miniOpenType = miniOpenType;
    }

    public String getMiniPath() {
        return miniPath;
    }

    public void setMiniPath(String miniPath) {
        this.miniPath = miniPath;
    }

    public String getVideoUrl() {
        return videoUrl;
    }

    public void setVideoUrl(String videoUrl) {
        this.videoUrl = videoUrl;
    }
}
