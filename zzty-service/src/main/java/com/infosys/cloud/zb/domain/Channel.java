package com.infosys.cloud.zb.domain;

import com.infosys.cloud.common.domain.BaseEntity;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.io.Serializable;

/**
 * <p>频道</p>
 *
 * @author: ${author}
 * @date: 2023-04-24 17:03:01
 */
@Schema(name = "频道")
@Entity
@Table(name = "channel")
public class Channel extends BaseEntity implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 频道_id
     */
    @Schema(name = "频道_id")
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
     * 英文名称
     */
    @Schema(name = "英文名称")
    @Size(max = 100)
    @Column(name = "name_en", length = 100)
    private String nameEn;

    /**
     * 图片
     */
    @Schema(name = "图片")
    @Size(max = 100)
    @Column(name = "photo", length = 100)
    private String photo;

    /**
     * 序列
     */
    @Schema(name = "序列")
    @Column(name = "order_num")
    private Long orderNum;

    /**
     * 可以删除
     */
    @Schema(name = "可以删除")
    @Column(name = "can_del")
    private Long canDel;

    /**
     * 是否删除
     */
    @Schema(name = "是否删除")
    @Column(name = "is_del")
    private Long isDel;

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

    public String getNameEn() {
        return nameEn;
    }

    public void setNameEn(String nameEn) {
        this.nameEn = nameEn;
    }

    public String getPhoto() {
        return photo;
    }

    public void setPhoto(String photo) {
        this.photo = photo;
    }

    public Long getOrderNum() {
        return orderNum;
    }

    public void setOrderNum(Long orderNum) {
        this.orderNum = orderNum;
    }

    public Long getCanDel() {
        return canDel;
    }

    public void setCanDel(Long canDel) {
        this.canDel = canDel;
    }

    public Long getIsDel() {
        return isDel;
    }

    public void setIsDel(Long isDel) {
        this.isDel = isDel;
    }
}
