package com.infosys.cloud.system.web.rest;

import com.infosys.app.annotation.SearchList;
import com.infosys.app.bean.SearchBean;
import com.infosys.cloud.common.domain.OperationLog;
import com.infosys.cloud.common.repository.OperationLogRepository;
import com.infosys.cloud.system.service.OperationLogService;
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
 * <p>操作日志 resource controller</p>
 *
 * @author: ${author}
 * @date: 2021-11-01 16:53:58
 */
@Tag(name = "操作日志 resource controller")
@RestController
@RequestMapping(path = "/api/operation_log")
public class OperationLogResource {

    private OperationLogRepository repository;

    private OperationLogService service;

    public OperationLogResource(OperationLogRepository repository, OperationLogService service) {
        this.repository = repository;
        this.service = service;
    }

    /**
     * 列表
     * @param pageable
     * @param search
     * @return
     */
    @Operation(summary = "列表")
    @RequestMapping(value = "/list", method = { RequestMethod.GET, RequestMethod.POST })
    public ResponseEntity<Page> list(@PageableDefault Pageable pageable, @SearchList List<SearchBean> search) {
        Page<OperationLog> p = service.findAll(search, pageable);
        return new ResponseEntity(p, HttpStatus.OK);
    }

    /**
     * 查询
     * @param id
     * @return
     */
    @Operation(summary = "查询")
    @GetMapping("/{id}")
    public ResponseEntity<OperationLog> get(@PathVariable Long id) {
        Optional<OperationLog> op = repository.findById(id);
        return new ResponseEntity(op.orElseThrow(), HttpStatus.OK);
    }

    /**
     * 保存
     * @param entity
     * @return
     */
    @Operation(summary = "保存")
    @PutMapping("/{id}")
    public ResponseEntity<OperationLog> save(@RequestBody OperationLog entity) {
        OperationLog newEntity = repository.save(entity);
        return new ResponseEntity(newEntity, HttpStatus.OK);
    }

    /**
     * 删除
     * @param id
     * @return
     */
    @Operation(summary = "删除")
    @DeleteMapping("/{id}")
    public ResponseEntity delete(@PathVariable Long id) {
        repository.deleteById(id);
        return new ResponseEntity(HttpStatus.OK);
    }
}
