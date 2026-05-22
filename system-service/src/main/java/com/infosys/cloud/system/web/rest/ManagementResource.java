package com.infosys.cloud.system.web.rest;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingClass;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.*;

@Tag(name = "系统信息服务")
@Controller("ManagementResource")
@RequestMapping(path = "/api/management")
@ConditionalOnMissingClass(value = { "org.springframework.cloud.client.discovery.DiscoveryClient" })
@ConditionalOnMissingBean(type = { "org.springframework.cloud.client.discovery.DiscoveryClient" })
public class ManagementResource {

    /**
     * 返回所有实例
     * @return
     */
    @Operation(summary = "返回所有实例")
    @GetMapping("/instances")
    @ResponseBody
    public ResponseEntity<List> getInstances() {
        Map m = new HashMap<>();
        m.put("service", "local");
        m.put("instance", "");
        m.put("uri", ".");
        m.put("management.context-path", "");
        return new ResponseEntity<>(List.of(m), HttpStatus.OK);
    }

    /**
     * 返回监控信息
     * @param type
     * @return
     */
    @Operation(summary = "返回监控信息")
    @GetMapping("/info/{type}")
    public String getInfo(@PathVariable String type) {
        return "forward:/management/" + type;
    }

    /**
     * 设置日志
     * @param name
     * @param request
     * @param response
     * @return
     */
    @Operation(summary = "设置日志")
    @PostMapping("/loggers/{name}")
    public void setLoggers(@PathVariable String name, HttpServletRequest request, HttpServletResponse response)
        throws ServletException, IOException {
        request.getRequestDispatcher("/management/loggers/" + name).forward(request, response);
    }
}
