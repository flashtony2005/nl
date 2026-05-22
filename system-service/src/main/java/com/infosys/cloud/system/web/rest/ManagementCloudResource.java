package com.infosys.cloud.system.web.rest;

import com.infosys.framework.web.client.OAuth2RestTemplate;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.*;
import java.util.stream.Collectors;
import org.springframework.boot.autoconfigure.condition.ConditionalOnBean;
import org.springframework.boot.autoconfigure.condition.ConditionalOnClass;
import org.springframework.cloud.client.discovery.DiscoveryClient;
import org.springframework.cloud.client.serviceregistry.Registration;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@Tag(name = "系统信息服务")
@RestController("ManagementCloudResource")
@RequestMapping(path = "/api/management")
@ConditionalOnClass(name = { "org.springframework.cloud.client.discovery.DiscoveryClient" })
@ConditionalOnBean({ OAuth2RestTemplate.class, DiscoveryClient.class })
public class ManagementCloudResource {

    DiscoveryClient discoveryClient;

    private Registration registration;

    OAuth2RestTemplate oAuth2RestTemplate;

    public ManagementCloudResource(DiscoveryClient discoveryClient, Registration registration, OAuth2RestTemplate oAuth2RestTemplate) {
        this.discoveryClient = discoveryClient;
        this.registration = registration;
        this.oAuth2RestTemplate = oAuth2RestTemplate;
    }

    private static final List<String> ignoreService = Arrays.asList("eureka", "config");

    @Operation(summary = "返回所有实例")
    @GetMapping("/instances")
    public ResponseEntity<List> getInstances() {
        List resources = new ArrayList<>();
        if (this.registration != null) {
            resources =
                discoveryClient
                    .getServices()
                    .stream()
                    .filter(s -> !ignoreService.contains(s))
                    .flatMap(serviceId -> discoveryClient.getInstances(serviceId).stream())
                    .map(serviceInstance -> {
                        Map m = new HashMap<>();
                        m.put("service", serviceInstance.getServiceId());
                        m.put("instance", serviceInstance.getInstanceId());
                        m.put("uri", serviceInstance.getUri());
                        m.putAll(serviceInstance.getMetadata());
                        return m;
                    })
                    .collect(Collectors.toList());
        }
        return new ResponseEntity(resources, HttpStatus.OK);
    }

    /**
     * 返回监控信息
     * @param type
     * @param instanceUri
     * @return
     */
    @Operation(summary = "返回监控信息")
    @GetMapping("/info/{type}")
    public ResponseEntity getInfo(@PathVariable String type, @RequestParam("i") String instanceUri) {
        Map m = oAuth2RestTemplate.getForObject(instanceUri + "/management/" + type, HashMap.class);
        return new ResponseEntity(m, HttpStatus.OK);
    }

    /**
     * 设置日志
     * @param name
     * @param body
     * @param instanceUri
     * @return
     */
    @Operation(summary = "设置日志")
    @PostMapping("/loggers/{name}")
    public ResponseEntity setLoggers(@PathVariable String name, @RequestBody Map body, @RequestParam("i") String instanceUri) {
        Map m = oAuth2RestTemplate.postForObject(instanceUri + "/management/loggers/" + name, body, HashMap.class);
        return new ResponseEntity(m, HttpStatus.OK);
    }
}
