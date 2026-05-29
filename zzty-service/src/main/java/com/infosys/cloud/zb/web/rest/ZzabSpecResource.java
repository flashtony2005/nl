package com.infosys.cloud.zb.web.rest;

import com.infosys.app.annotation.SearchList;
import com.infosys.app.bean.SearchBean;
import com.infosys.app.jdbc.Criteria;
import com.infosys.app.service.dto.DictionaryDto;
import com.infosys.cloud.common.service.FileService;
import com.infosys.cloud.zb.domain.*;
import com.infosys.cloud.zb.repository.*;
import com.infosys.cloud.zb.service.*;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.math.BigDecimal;
import java.util.*;
import java.util.stream.Collectors;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * <p>课程规格 resource controller</p>
 *
 * @author: ${author}
 * @date: 2026-05-29 09:30:03
 */
@Tag(name = "课程规格 resource controller")
@RestController
@RequestMapping(path = "/api/zzab_spec")
public class ZzabSpecResource {

    private FileService fileService;

    private ZzabSpecRepository repository;

    private ZzabSpecService service;

    public ZzabSpecResource(ZzabSpecRepository repository, ZzabSpecService service, FileService fileService) {
        this.repository = repository;
        this.service = service;
        this.fileService = fileService;
    }

    /**
     * 课程规格列表
     * @param pageable 页信息
     * @param search 搜索条件
     * @return 课程规格清单
     */
    @Operation(summary = "课程规格列表")
    @RequestMapping(value = "/list", method = { RequestMethod.GET, RequestMethod.POST })
    public ResponseEntity<Page> list(@PageableDefault Pageable pageable, @SearchList List<SearchBean> search) {
        Page<ZzabSpec> p = service.findAll(search, pageable);
        return new ResponseEntity(p, HttpStatus.OK);
    }

    /**
     * 课程规格查询
     * @param id 课程规格id值
     * @return 课程规格信息
     */
    @Operation(summary = "课程规格查询")
    @GetMapping("/{id}")
    public ResponseEntity<ZzabSpec> get(@PathVariable Long id) {
        Optional<ZzabSpec> op = repository.findById(id);
        return new ResponseEntity(op.orElseThrow(), HttpStatus.OK);
    }

    /**
     * 课程规格保存
     * @param entity 课程规格数据
     * @return 保存结果
     */
    @Operation(summary = "课程规格保存")
    @PutMapping
    public ResponseEntity<ZzabSpec> save(@RequestBody ZzabSpec entity) {
        ZzabSpec newEntity = repository.save(entity);
        if (entity.getFile() != null) {
            entity.getFile().setTableId(String.valueOf(newEntity.getZzabSpec01()));
            fileService.batchSave(entity.getFile());
        }
        return new ResponseEntity(newEntity, HttpStatus.OK);
    }

    /**
     * 课程规格删除
     * @param id 课程规格id值
     * @return 删除结果
     */
    @Operation(summary = "课程规格删除")
    @DeleteMapping("/{id}")
    public ResponseEntity delete(@PathVariable Long id) {
        repository.deleteById(id);
        return new ResponseEntity(HttpStatus.OK);
    }
    /**
     * 课程规格数据字典
     * @return 课程规格数据字典清单
     */
    /*
    @Operation(summary = "课程规格数据字典清单")
    @GetMapping(value = "/dictionary")
    public ResponseEntity dictionary() {
        return new ResponseEntity(repository.findAll()
            .stream()
            .map(entity -> new DictionaryDto(entity.getZzabSpec01(), entity.getZzabSpec02()))
            .collect(Collectors.toList()), HttpStatus.OK);
    }
    */
}
