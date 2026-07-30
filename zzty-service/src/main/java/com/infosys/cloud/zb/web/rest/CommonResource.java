package com.infosys.cloud.zb.web.rest;

import com.infosys.app.annotation.SearchList;
import com.infosys.app.bean.SearchBean;
import com.infosys.cloud.common.service.FileService;
import com.infosys.cloud.zb.domain.ZzabSpec;
import com.infosys.cloud.zb.repository.ZzabSpecRepository;
import com.infosys.cloud.zb.service.CommonService;
import com.infosys.cloud.zb.service.ZzabSpecService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * <p>通用 resource controller</p>
 *
 * @author: ${author}
 * @date: 2026-05-29 09:30:03
 */
@Tag(name = "通用 resource controller")
@RestController
@RequestMapping(path = "/api/common")
public class CommonResource {

    private FileService fileService;

    private CommonService service;

    public CommonResource(CommonService service, FileService fileService) {
        this.service = service;
        this.fileService = fileService;
    }

    /**
     * 获取下一排序
     * @return 获取下一排序
     */
    @GetMapping("nextSort/{tableName}")
    public ResponseEntity nextSort(@PathVariable String tableName) {
        return new ResponseEntity(service.nextSort(tableName), HttpStatus.OK);
    }
}
