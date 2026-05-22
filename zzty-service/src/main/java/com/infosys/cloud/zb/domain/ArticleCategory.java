package com.infosys.cloud.zb.domain;

import com.infosys.cloud.common.domain.BaseEntity;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.io.Serializable;
import java.util.Date;

/**
 * <p>文章分类表。标签、专题、类别等都属于category。</p>
 *
 * @author: ${author}
 * @date: 2023-07-04 15:57:08
 */
@Schema(name = "文章分类表。标签、专题、类别等都属于category。")
@Entity
@Table(name = "article_category")
public class ArticleCategory extends BaseEntity implements Serializable {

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
     * 父级分类的ID
     */
    @Schema(name = "父级分类的ID")
    @NotNull
    @Column(name = "pid")
    private Integer pid;

    /**
     * 分类创建的用户ID
     */
    @Schema(name = "分类创建的用户ID")
    @Column(name = "user_id")
    private Integer userId;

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
    @Size(max = 512)
    @Column(name = "title", length = 512)
    private String title;

    /**
     * 内容描述
     */
    @Schema(name = "内容描述")
    @Column(name = "content")
    private String content;

    /**
     * 摘要
     */
    @Schema(name = "摘要")
    @Column(name = "summary")
    private String summary;

    /**
     * 模板样式
     */
    @Schema(name = "模板样式")
    @Size(max = 32)
    @Column(name = "style", length = 32)
    private String style;

    /**
     * 类型，比如：分类、tag、专题
     */
    @Schema(name = "类型，比如：分类、tag、专题")
    @Size(max = 32)
    @Column(name = "type", length = 32)
    private String type;

    /**
     * 图标
     */
    @Schema(name = "图标")
    @Size(max = 128)
    @Column(name = "icon", length = 128)
    private String icon;

    /**
     * 该分类的内容数量
     */
    @Schema(name = "该分类的内容数量")
    @Column(name = "count")
    private Integer count;

    /**
     * 排序编码
     */
    @Schema(name = "排序编码")
    @Column(name = "order_number")
    private Integer orderNumber;

    /**
     * 标识
     */
    @Schema(name = "标识")
    @Size(max = 256)
    @Column(name = "flag", length = 256)
    private String flag;

    /**
     * SEO关键字
     */
    @Schema(name = "SEO关键字")
    @Size(max = 256)
    @Column(name = "meta_keywords", length = 256)
    private String metaKeywords;

    /**
     * SEO描述内容
     */
    @Schema(name = "SEO描述内容")
    @Size(max = 256)
    @Column(name = "meta_description", length = 256)
    private String metaDescription;

    /**
     * 创建日期
     */
    @Schema(name = "创建日期")
    @Column(name = "created")
    private Date created;

    /**
     * 修改日期
     */
    @Schema(name = "修改日期")
    @Column(name = "modified")
    private Date modified;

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

    public Integer getUserId() {
        return userId;
    }

    public void setUserId(Integer userId) {
        this.userId = userId;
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

    public String getSummary() {
        return summary;
    }

    public void setSummary(String summary) {
        this.summary = summary;
    }

    public String getStyle() {
        return style;
    }

    public void setStyle(String style) {
        this.style = style;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public String getIcon() {
        return icon;
    }

    public void setIcon(String icon) {
        this.icon = icon;
    }

    public Integer getCount() {
        return count;
    }

    public void setCount(Integer count) {
        this.count = count;
    }

    public Integer getOrderNumber() {
        return orderNumber;
    }

    public void setOrderNumber(Integer orderNumber) {
        this.orderNumber = orderNumber;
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
}
