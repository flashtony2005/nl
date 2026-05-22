package com.infosys.cloud.system.web.rest;

import com.infosys.app.annotation.SearchList;
import com.infosys.app.bean.SearchBean;
import com.infosys.cloud.common.domain.ErrorLog;
import com.infosys.cloud.common.repository.ErrorLogRepository;
import com.infosys.cloud.system.service.ErrorLogService;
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
 * <p>错误日志 resource controller</p>
 *
 * @author: ${author}
 * @date: 2022-03-10 15:07:56
 */
@Tag(name = "错误日志 resource controller")
@RestController
@RequestMapping(path = "/api/error_log")
public class ErrorLogResource {

    private ErrorLogRepository repository;

    private ErrorLogService service;

    public ErrorLogResource(ErrorLogRepository repository, ErrorLogService service) {
        this.repository = repository;
        this.service = service;
    }

    /**
     * 错误日志列表
     * @param pageable
     * @param search
     * @return
     */
    @Operation(summary = "错误日志列表")
    @RequestMapping(value = "/list", method = { RequestMethod.GET, RequestMethod.POST })
    public ResponseEntity<Page> list(@PageableDefault Pageable pageable, @SearchList List<SearchBean> search) {
        Page<ErrorLog> p = service.findAll(search, pageable);
        return new ResponseEntity(p, HttpStatus.OK);
    }

    /**
     * 错误日志查询
     * @param id
     * @return
     */
    @Operation(summary = "错误日志查询")
    @GetMapping("/{id}")
    public ResponseEntity<ErrorLog> get(@PathVariable Long id) {
        Optional<ErrorLog> op = repository.findById(id);
        return new ResponseEntity(op.orElseThrow(), HttpStatus.OK);
    }

    /**
     * 错误日志保存
     * @param entity
     * @return
     */
    @Operation(summary = "错误日志保存")
    @PutMapping("/{id}")
    public ResponseEntity<ErrorLog> save(@RequestBody ErrorLog entity) {
        ErrorLog newEntity = repository.save(entity);
        return new ResponseEntity(newEntity, HttpStatus.OK);
    }

    /**
     * 错误日志删除
     * @param id
     * @return
     */
    @Operation(summary = "错误日志删除")
    @DeleteMapping("/{id}")
    public ResponseEntity delete(@PathVariable Long id) {
        repository.deleteById(id);
        return new ResponseEntity(HttpStatus.OK);
    }
}
