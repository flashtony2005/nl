package com.infosys.cloud.common.domain;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import jakarta.validation.constraints.Size;
import java.io.Serializable;
import java.util.Date;

/**
 * <p></p>
 *
 * @author: ${author}
 * @date: 2021-11-01 16:53:58
 */
@Schema(name = "操作日志")
@Entity
@Table(name = "operation_log")
public class OperationLog implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * ID
     */
    @Schema(name = "ID")
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    /**
     * 用户
     */
    @Schema(name = "用户")
    @Size(max = 255)
    @Column(name = "user", length = 255)
    private String user;

    /**
     * 操作
     */
    @Schema(name = "操作")
    @Size(max = 255)
    @Column(name = "operation", length = 255)
    private String operation;

    /**
     * 时间
     */
    @Schema(name = "时间")
    @Column(name = "operation_time")
    private Date operationTime;

    /**
     * ip地址
     */
    @Schema(name = "ip地址")
    @Size(max = 255)
    @Column(name = "ip", length = 255)
    private String ip;

    /**
     * 访问链接
     */
    @Schema(name = "访问链接")
    @Size(max = 255)
    @Column(name = "url", length = 255)
    private String url;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getUser() {
        return user;
    }

    public void setUser(String user) {
        this.user = user;
    }

    public String getOperation() {
        return operation;
    }

    public void setOperation(String operation) {
        this.operation = operation;
    }

    public Date getOperationTime() {
        return operationTime;
    }

    public void setOperationTime(Date operationTime) {
        this.operationTime = operationTime;
    }

    public String getIp() {
        return ip;
    }

    public void setIp(String ip) {
        this.ip = ip;
    }

    public String getUrl() {
        return url;
    }

    public void setUrl(String url) {
        this.url = url;
    }
}
