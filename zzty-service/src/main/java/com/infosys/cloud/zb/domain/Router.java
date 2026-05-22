package com.infosys.cloud.zb.domain;

import com.infosys.cloud.common.domain.BaseEntity;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.io.Serializable;

/**
 * <p>线路</p>
 *
 * @author: ${author}
 * @date: 2023-04-24 17:03:02
 */
@Schema(name = "线路")
@Entity
@Table(name = "router")
public class Router extends BaseEntity implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * router_id
     */
    @Schema(name = "router_id")
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    /**
     * 名称
     */
    @Schema(name = "名称")
    @Size(max = 100)
    @Column(name = "name", length = 100)
    private String name;

    /**
     *  注解
     */
    @Schema(name = "注解")
    @Size(max = 100)
    @Column(name = "desc_cn", length = 100)
    private String desc;

    /**
     * 中文注解
     */
    @Schema(name = "英文注解 ")
    @Size(max = 100)
    @Column(name = "desc_en", length = 100)
    private String descEn;

    /**
     * 英文名称
     */
    @Schema(name = "英文名称")
    @Size(max = 100)
    @Column(name = "name_en", length = 100)
    private String nameEn;

    /**
     * 序列
     */
    @Schema(name = "序列")
    @Column(name = "order_num")
    private Long orderNum;

    /**
     * 图片
     */
    @Schema(name = "图片")
    @Size(max = 100)
    @Column(name = "photo", length = 100)
    private String photo;

    /**
     * 图片
     */
    @Schema(name = "图片")
    @Size(max = 1000)
    @Column(name = "photo_list", length = 1000)
    private String photoList;

    /**
     * 时长
     */
    @Schema(name = "时长")
    @Size(max = 100)
    @Column(name = "time_long", length = 100)
    private String timeLong;

    /**
     * 距离
     */
    @Schema(name = "距离")
    @Size(max = 100)
    @Column(name = "distance", length = 100)
    private String distance;

    /**
     * 是否外link
     */
    @Schema(name = "是否外link")
    @Column(name = "is_out_link")
    private Long isOutLink;

    /**
     * link
     */
    @Schema(name = "link")
    @Size(max = 100)
    @Column(name = "out_link", length = 100)
    private String outLink;

    /**
     * 内容
     */
    @Schema(name = "内容")
    @Size(max = 100)
    @Column(name = "content", length = 100)
    private String content;

    /**
     * 状态
     */
    @Schema(name = "状态")
    @Column(name = "status")
    private Long status;

    /**
     * 是否删除
     */
    @Schema(name = "是否删除")
    @Column(name = "is_del")
    private Long isDel;

    /**
     * 时间
     */
    @Schema(name = "时间")
    @Size(max = 100)
    @Column(name = "create_time", length = 100)
    private String createTime;

    /**
     * 标示
     */
    @Schema(name = "标示")
    @Column(name = "marker_list")
    private String markerList;

    /**
     * 线路
     */
    @Schema(name = "线路")
    @Column(name = "polyline")
    private String polyline;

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

    public String getDesc() {
        return desc;
    }

    public void setDesc(String desc) {
        this.desc = desc;
    }

    public String getDescEn() {
        return descEn;
    }

    public void setDescEn(String descEn) {
        this.descEn = descEn;
    }

    public String getNameEn() {
        return nameEn;
    }

    public void setNameEn(String nameEn) {
        this.nameEn = nameEn;
    }

    public Long getOrderNum() {
        return orderNum;
    }

    public void setOrderNum(Long orderNum) {
        this.orderNum = orderNum;
    }

    public String getPhoto() {
        return photo;
    }

    public void setPhoto(String photo) {
        this.photo = photo;
    }

    public String getPhotoList() {
        return photoList;
    }

    public void setPhotoList(String photoList) {
        this.photoList = photoList;
    }

    public String getTimeLong() {
        return timeLong;
    }

    public void setTimeLong(String timeLong) {
        this.timeLong = timeLong;
    }

    public String getDistance() {
        return distance;
    }

    public void setDistance(String distance) {
        this.distance = distance;
    }

    public Long getIsOutLink() {
        return isOutLink;
    }

    public void setIsOutLink(Long isOutLink) {
        this.isOutLink = isOutLink;
    }

    public String getOutLink() {
        return outLink;
    }

    public void setOutLink(String outLink) {
        this.outLink = outLink;
    }

    public String getContent() {
        return content;
    }

    public void setContent(String content) {
        this.content = content;
    }

    public Long getStatus() {
        return status;
    }

    public void setStatus(Long status) {
        this.status = status;
    }

    public Long getIsDel() {
        return isDel;
    }

    public void setIsDel(Long isDel) {
        this.isDel = isDel;
    }

    public String getCreateTime() {
        return createTime;
    }

    public void setCreateTime(String createTime) {
        this.createTime = createTime;
    }

    public String getMarkerList() {
        return markerList;
    }

    public void setMarkerList(String markerList) {
        this.markerList = markerList;
    }

    public String getPolyline() {
        return polyline;
    }

    public void setPolyline(String polyline) {
        this.polyline = polyline;
    }
}
