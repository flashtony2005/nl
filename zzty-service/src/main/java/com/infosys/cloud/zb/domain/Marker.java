package com.infosys.cloud.zb.domain;

import com.infosys.cloud.common.domain.BaseEntity;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.io.Serializable;

/**
 * <p>标示点</p>
 *
 * @author: ${author}
 * @date: 2023-04-24 17:30:36
 */
@Schema(name = "标示点")
@Entity
@Table(name = "marker")
public class Marker extends BaseEntity implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * id
     */
    @Schema(name = "id")
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    /**
     * 管理员id
     */
    @Schema(name = "管理员id")
    @Column(name = "admin_id")
    private Long adminId;

    /**
     * 名称
     */
    @Schema(name = "名称")
    @Size(max = 100)
    @Column(name = "name", length = 100)
    private String name;

    /**
     * 英文名称
     */
    @Schema(name = "英文名称 ")
    @Size(max = 100)
    @Column(name = "name_en", length = 100)
    private String nameEn;

    /**
     * 注解
     */
    @Schema(name = "注解")
    @Size(max = 2000)
    @Column(name = "desc_cn", length = 2000)
    private String descCn;

    /**
     * 英文注解
     */
    @Schema(name = "英文注解 ")
    @Size(max = 2000)
    @Column(name = "desc_en", length = 2000)
    private String descEn;

    /**
     * 频道Id
     */
    @Schema(name = "频道Id")
    @Size(max = 10)
    @Column(name = "channel_id", length = 10)
    private String channelId;

    /**
     * 序列
     */
    @Schema(name = "序列")
    @Size(max = 10)
    @Column(name = "order_num", length = 10)
    private String orderNum;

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
     * 标签
     */
    @Schema(name = "标签")
    @Size(max = 1000)
    @Column(name = "tag", length = 1000)
    private String tag;

    /**
     * 纬度
     */
    @Schema(name = "纬度")
    @Column(name = "lat")
    private Double lat;

    /**
     * 经度
     */
    @Schema(name = "经度")
    @Column(name = "lng")
    private Double lng;

    /**
     * 开放时间
     */
    @Schema(name = "开放时间")
    @Size(max = 100)
    @Column(name = "open_time", length = 100)
    private String openTime;

    /**
     * 电话
     */
    @Schema(name = "电话")
    @Size(max = 100)
    @Column(name = "phone", length = 100)
    private String phone;

    /**
     * 地址
     */
    @Schema(name = "地址")
    @Size(max = 100)
    @Column(name = "address", length = 100)
    private String address;

    /**
     * 中文讲解
     */
    @Schema(name = "中文讲解")
    @Size(max = 1000)
    @Column(name = "explain_cn", length = 1000)
    private String explainCn;

    /**
     * 英文讲解
     */
    @Schema(name = "英文讲解")
    @Size(max = 1000)
    @Column(name = "explain_en", length = 1000)
    private String explainEn;

    /**
     * 是否外link
     */
    @Schema(name = "是否外link")
    @Size(max = 100)
    @Column(name = "is_out_link", length = 100)
    private String isOutLink;

    /**
     * link
     */
    @Schema(name = "link")
    @Size(max = 1000)
    @Column(name = "out_link", length = 1000)
    private String outLink;

    /**
     * 内容
     */
    @Schema(name = "内容")
    @Size(max = 1000)
    @Column(name = "content", length = 1000)
    private String content;

    /**
     * 是否删除
     */
    @Schema(name = "是否删除")
    @Size(max = 10)
    @Column(name = "is_del", length = 10)
    private String isDel;

    /**
     * 时间
     */
    @Schema(name = "时间")
    @Size(max = 100)
    @Column(name = "create_time", length = 100)
    private String createTime;

    /**
     * 状态
     */
    @Schema(name = "状态")
    @Size(max = 10)
    @Column(name = "status", length = 10)
    private String status;

    /**
     * 能否打卡
     */
    @Schema(name = "能否打卡")
    @Size(max = 10)
    @Column(name = "can_daka", length = 10)
    private String canDaka;

    /**
     * 频道
     */
    @Schema(name = "频道")
    @Size(max = 100)
    @Column(name = "channel_name", length = 100)
    private String channelName;

    /**
     * 频道图示
     */
    @Schema(name = "频道图示")
    @Size(max = 1000)
    @Column(name = "channel_photo", length = 1000)
    private String channelPhoto;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getAdminId() {
        return adminId;
    }

    public void setAdminId(Long adminId) {
        this.adminId = adminId;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getNameEn() {
        return nameEn;
    }

    public void setNameEn(String nameEn) {
        this.nameEn = nameEn;
    }

    public String getDescCn() {
        return descCn;
    }

    public void setDesc(String descCn) {
        this.descCn = descCn;
    }

    public String getDescEn() {
        return descEn;
    }

    public void setDescEn(String descEn) {
        this.descEn = descEn;
    }

    public String getChannelId() {
        return channelId;
    }

    public void setChannelId(String channelId) {
        this.channelId = channelId;
    }

    public String getOrderNum() {
        return orderNum;
    }

    public void setOrderNum(String orderNum) {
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

    public String getTag() {
        return tag;
    }

    public void setTag(String tag) {
        this.tag = tag;
    }

    public Double getLat() {
        return lat;
    }

    public void setLat(Double lat) {
        this.lat = lat;
    }

    public Double getLng() {
        return lng;
    }

    public void setLng(Double lng) {
        this.lng = lng;
    }

    public String getOpenTime() {
        return openTime;
    }

    public void setOpenTime(String openTime) {
        this.openTime = openTime;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public String getExplainCn() {
        return explainCn;
    }

    public void setExplainCn(String explainCn) {
        this.explainCn = explainCn;
    }

    public String getExplainEn() {
        return explainEn;
    }

    public void setExplainEn(String explainEn) {
        this.explainEn = explainEn;
    }

    public String getIsOutLink() {
        return isOutLink;
    }

    public void setIsOutLink(String isOutLink) {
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

    public String getIsDel() {
        return isDel;
    }

    public void setIsDel(String isDel) {
        this.isDel = isDel;
    }

    public String getCreateTime() {
        return createTime;
    }

    public void setCreateTime(String createTime) {
        this.createTime = createTime;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getCanDaka() {
        return canDaka;
    }

    public void setCanDaka(String canDaka) {
        this.canDaka = canDaka;
    }

    public String getChannelName() {
        return channelName;
    }

    public void setChannelName(String channelName) {
        this.channelName = channelName;
    }

    public String getChannelPhoto() {
        return channelPhoto;
    }

    public void setChannelPhoto(String channelPhoto) {
        this.channelPhoto = channelPhoto;
    }
}
