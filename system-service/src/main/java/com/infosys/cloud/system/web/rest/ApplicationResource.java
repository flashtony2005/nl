package com.infosys.cloud.system.web.rest;

import com.infosys.app.annotation.SearchList;
import com.infosys.app.bean.SearchBean;
import com.infosys.app.jdbc.Criteria;
import com.infosys.cloud.system.domain.*;
import com.infosys.cloud.system.repository.*;
import com.infosys.cloud.system.service.*;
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
 * <p>应用管理 resource controller</p>
 *
 * @author: ${author}
 * @date: 2022-02-09 16:19:48
 */
@Tag(name = "应用管理 resource controller")
@RestController
@RequestMapping(path = "/api/application")
public class ApplicationResource {

    private ApplicationRepository repository;

    private ApplicationService service;

    public ApplicationResource(ApplicationRepository repository, ApplicationService service) {
        this.repository = repository;
        this.service = service;
    }

    /**
     * 应用管理列表
     * @param pageable
     * @param search
     * @return
     */
    @Operation(summary = "应用管理列表")
    @RequestMapping(value = "/list", method = { RequestMethod.GET, RequestMethod.POST })
    public ResponseEntity<Page> list(@PageableDefault Pageable pageable, @SearchList List<SearchBean> search) {
        Page<Application> p = service.findAll(search, pageable);
        return new ResponseEntity(p, HttpStatus.OK);
    }

    /**
     * 应用管理查询
     * @param id
     * @return
     */
    @Operation(summary = "应用管理查询")
    @GetMapping("/{id}")
    public ResponseEntity<Application> get(@PathVariable Integer id) {
        Optional<Application> op = repository.findById(id);
        return new ResponseEntity(op.orElseThrow(), HttpStatus.OK);
    }

    /**
     * 应用管理保存
     * @param entity
     * @return
     */
    @Operation(summary = "应用管理保存")
    @PutMapping("/{id}")
    public ResponseEntity<Application> save(@RequestBody Application entity) {
        Application newEntity = repository.save(entity);
        return new ResponseEntity(newEntity, HttpStatus.OK);
    }

    /**
     * 应用管理删除
     * @param id
     * @return
     */
    @Operation(summary = "应用管理删除")
    @DeleteMapping("/{id}")
    public ResponseEntity delete(@PathVariable Integer id) {
        repository.deleteById(id);
        return new ResponseEntity(HttpStatus.OK);
    }
}
