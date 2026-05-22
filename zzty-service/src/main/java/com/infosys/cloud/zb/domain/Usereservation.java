package com.infosys.cloud.zb.domain;

import com.infosys.cloud.common.domain.BaseEntity;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.io.Serializable;

/**
 * <p>用户预定表</p>
 *
 * @author: ${author}
 * @date: 2023-11-04 09:02:28
 */
@Schema(name = "用户预定表")
@Entity
@Table(name = "usereservation")
public class Usereservation extends BaseEntity implements Serializable {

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
     * 预定时段id
     */
    @Schema(name = "预定时段id")
    @Column(name = "reservationruleid")
    private Long reservationruleid;

    /**
     * 预约id
     */
    @Schema(name = "预约id")
    @Column(name = "reservationid")
    private Long reservationid;

    /**
     * 用户id
     */
    @Schema(name = "用户id")
    @Size(max = 250)
    @Column(name = "openid", length = 250)
    private String openid;

    /**
     * 呢称
     */
    @Schema(name = "呢称")
    @Size(max = 250)
    @Column(name = "avatarname", length = 250)
    private String avatarname;

    /**
     * 电话
     */
    @Schema(name = "电话")
    @Size(max = 250)
    @Column(name = "telphone", length = 250)
    private String telphone;

    /**
     * 预约总人数
     */
    @Schema(name = "预约总人数")
    @Column(name = "usecount")
    private Integer usecount;

    /**
     * 是否使用
     */
    @Schema(name = "是否使用")
    @Size(max = 250)
    @Column(name = "isused", length = 250)
    private String isused;

    @Column(name = "state")
    private Integer state;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getReservationruleid() {
        return reservationruleid;
    }

    public void setReservationruleid(Long reservationruleid) {
        this.reservationruleid = reservationruleid;
    }

    public Long getReservationid() {
        return reservationid;
    }

    public void setReservationid(Long reservationid) {
        this.reservationid = reservationid;
    }

    public String getOpenid() {
        return openid;
    }

    public void setOpenid(String openid) {
        this.openid = openid;
    }

    public String getAvatarname() {
        return avatarname;
    }

    public void setAvatarname(String avatarname) {
        this.avatarname = avatarname;
    }

    public String getTelphone() {
        return telphone;
    }

    public void setTelphone(String telphone) {
        this.telphone = telphone;
    }

    public Integer getUsecount() {
        return usecount;
    }

    public void setUsecount(Integer usecount) {
        this.usecount = usecount;
    }

    public String getIsused() {
        return isused;
    }

    public void setIsused(String isused) {
        this.isused = isused;
    }

    public Integer getState() {
        return state;
    }

    public void setState(Integer state) {
        this.state = state;
    }
}
