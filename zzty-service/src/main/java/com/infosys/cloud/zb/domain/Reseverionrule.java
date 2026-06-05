package com.infosys.cloud.zb.domain;

import com.infosys.app.file.web.rest.vm.FileUploadSupport;
import com.infosys.cloud.common.domain.BaseEntity;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.io.Serializable;
import java.util.Date;

/**
 * <p></p>
 *
 * @author: ${author}
 * @date: 2023-11-04 09:02:28
 */
@Entity
@Table(name = "reseverionrule")
public class Reseverionrule extends FileUploadSupport implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键
     */
    @Schema(name = "主键")
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    /**
     * 预约表主键
     */
    @Schema(name = "预约表主键")
    @Column(name = "reservationid")
    private Long reservationid;

    /**
     * 预约名
     */
    @Schema(name = "预约名")
    @Size(max = 255)
    @Column(name = "name", length = 255)
    private String name;

    /**
     * 类型
     */
    @Schema(name = "类型")
    @Size(max = 255)
    @Column(name = "type", length = 255)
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
     * 人数
     */
    @Schema(name = "人数")
    @Column(name = "viscount")
    private Long viscount;

    /**
     * 可预约人数
     */
    @Schema(name = "可预约人数")
    @Column(name = "remcount")
    private Long remcount;

    /**
     * 备注
     */
    @Schema(name = "备注")
    @Size(max = 255)
    @Column(name = "meno", length = 255)
    private String meno;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getReservationid() {
        return reservationid;
    }

    public void setReservationid(Long reservationid) {
        this.reservationid = reservationid;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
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

    public Long getViscount() {
        return viscount;
    }

    public void setViscount(Long viscount) {
        this.viscount = viscount;
    }

    public Long getRemcount() {
        return remcount;
    }

    public void setRemcount(Long remcount) {
        this.remcount = remcount;
    }

    public String getMeno() {
        return meno;
    }

    public void setMeno(String meno) {
        this.meno = meno;
    }
}
