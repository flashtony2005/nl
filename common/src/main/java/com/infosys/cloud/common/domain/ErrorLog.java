package com.infosys.cloud.common.domain;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import jakarta.validation.constraints.Size;
import java.io.Serializable;
import java.util.Date;

/**
 * <p>错误日志</p>
 *
 * @author: ${author}
 * @date: 2022-03-10 15:07:56
 */
@Schema(name = "错误日志")
@Entity
@Table(name = "error_log")
public class ErrorLog implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 编号
     */
    @Schema(name = "编号")
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    /**
     * 时间
     */
    @Schema(name = "时间")
    @Column(name = "create_time")
    private Date createTime;

    /**
     * 模块
     */
    @Schema(name = "模块")
    @Size(max = 100)
    @Column(name = "service", length = 100)
    private String service;

    /**
     * 错误信息
     */
    @Schema(name = "错误信息")
    @Size(max = 200)
    @Column(name = "message", length = 200)
    private String message;

    /**
     * 错误原因
     */
    @Schema(name = "错误原因")
    @Size(max = 200)
    @Column(name = "cause", length = 200)
    private String cause;

    /**
     * 类
     */
    @Schema(name = "类")
    @Size(max = 200)
    @Column(name = "clazz", length = 200)
    private String clazz;

    /**
     * 方法
     */
    @Schema(name = "方法")
    @Size(max = 200)
    @Column(name = "method", length = 200)
    private String method;

    /**
     * 参数
     */
    @Schema(name = "参数")
    @Column(name = "arguments")
    private String arguments;

    /**
     * 错误栈
     */
    @Schema(name = "错误栈")
    @Column(name = "stack")
    private String stack;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Date getCreateTime() {
        return createTime;
    }

    public void setCreateTime(Date createTime) {
        this.createTime = createTime;
    }

    public String getService() {
        return service;
    }

    public void setService(String service) {
        this.service = service;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public String getCause() {
        return cause;
    }

    public void setCause(String cause) {
        this.cause = cause;
    }

    public String getClazz() {
        return clazz;
    }

    public void setClazz(String clazz) {
        this.clazz = clazz;
    }

    public String getMethod() {
        return method;
    }

    public void setMethod(String method) {
        this.method = method;
    }

    public String getArguments() {
        return arguments;
    }

    public void setArguments(String arguments) {
        this.arguments = arguments;
    }

    public String getStack() {
        return stack;
    }

    public void setStack(String stack) {
        this.stack = stack;
    }
}
