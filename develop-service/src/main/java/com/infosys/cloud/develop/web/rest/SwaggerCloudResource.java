package com.infosys.cloud.develop.web.rest;

import com.infosys.cloud.develop.service.SwaggerService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "swagger服务")
@RestController
public class SwaggerCloudResource {

    @Autowired
    SwaggerService.SwaggerResources swaggerResources;

    @Operation(summary = "所有的服务swagger resources")
    @GetMapping("/api/swagger-resources/cloud")
    public ResponseEntity<List> swaggerResourcesProvider() {
        Map resources = swaggerResources.getResources(s -> true);
        return new ResponseEntity(resources, HttpStatus.OK);
    }
}
