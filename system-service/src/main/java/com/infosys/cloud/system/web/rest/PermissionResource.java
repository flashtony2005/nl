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
 * <p>权限设置 resource controller</p>
 *
 * @author: ${author}
 * @date: 2021-05-17 11:07:33
 */
@Tag(name = "权限设置 resource controller")
@RestController
@RequestMapping(path = "/api/permission")
public class PermissionResource {

    private PermissionRepository repository;

    private PermissionService service;

    public PermissionResource(PermissionRepository repository, PermissionService service) {
        this.repository = repository;
        this.service = service;
    }

    /**
     * 权限设置列表
     * @param pageable
     * @param search
     * @return
     */
    @Operation(summary = "权限设置列表")
    @RequestMapping(value = "/list", method = { RequestMethod.GET, RequestMethod.POST })
    public ResponseEntity<Page> list(@PageableDefault Pageable pageable, @SearchList List<SearchBean> search) {
        Page<Permission> p = service.findAll(search, pageable);
        return new ResponseEntity(p, HttpStatus.OK);
    }

    /**
     * 权限设置查询
     * @param id
     * @return
     */
    @Operation(summary = "权限设置查询")
    @GetMapping("/{id}")
    public ResponseEntity<Permission> get(@PathVariable Long id) {
        Optional<Permission> op = repository.findById(id);
        return new ResponseEntity(op.orElseThrow(), HttpStatus.OK);
    }

    /**
     * 权限设置保存
     * @param entity
     * @return
     */
    @Operation(summary = "权限设置保存")
    @PutMapping("/{id}")
    public ResponseEntity<Permission> save(@RequestBody Permission entity) {
        Permission newEntity = repository.save(entity);
        return new ResponseEntity(newEntity, HttpStatus.OK);
    }

    /**
     * 权限设置删除
     * @param id
     * @return
     */
    @Operation(summary = "权限设置删除")
    @DeleteMapping("/{id}")
    public ResponseEntity delete(@PathVariable Long id) {
        repository.deleteById(id);
        return new ResponseEntity(HttpStatus.OK);
    }
}
