package com.infosys.cloud.zb.web.rest;

import com.infosys.cloud.zb.domain.*;
import com.infosys.cloud.zb.repository.*;
import com.infosys.cloud.zb.service.*;
import com.infosys.app.annotation.SearchList;
import com.infosys.app.bean.SearchBean;
import com.infosys.app.jdbc.Criteria;
import com.infosys.app.service.dto.DictionaryDto;
import com.infosys.cloud.common.service.FileService;
import io.swagger.v3.oas.annotations.tags.Tag;
import io.swagger.v3.oas.annotations.Operation;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.stream.Collectors;

/**
 * <p>场地预约 resource controller</p>
 *
 * @author: ${author}
 * @date: 2026-05-11 16:55:45
 */
@Tag(name = "场地预约 resource controller")
@RestController
@RequestMapping(path = "/api/zzah")
public class ZzahResource {

    private FileService fileService;

    private ZzahRepository repository;

    private ZzahService service;

    public ZzahResource(ZzahRepository repository,ZzahService service, FileService fileService) {
        this.repository = repository;
        this.service = service;
        this.fileService = fileService;
    }

    /**
    * 场地预约列表
    * @param pageable 页信息
    * @param search 搜索条件
    * @return 场地预约清单
    */
    @Operation(summary = "场地预约列表")
    @RequestMapping(value = "/list", method = {RequestMethod.GET,RequestMethod.POST})
    public ResponseEntity<Page> list(@PageableDefault Pageable pageable, @SearchList List<SearchBean> search) {
        Page<Zzah> p = service.findAll(search, pageable);
        return new ResponseEntity(p, HttpStatus.OK);
    }

    /**
    * 场地预约查询
    * @param id 场地预约id值
    * @return 场地预约信息
    */
    @Operation(summary = "场地预约查询")
    @GetMapping("/{id}")
    public ResponseEntity<Zzah> get(@PathVariable Long id) {
        Optional<Zzah> op = repository.findById(id);
        return new ResponseEntity(op.orElseThrow(), HttpStatus.OK);
    }

    /**
    * 场地预约保存
    * @param entity 场地预约数据
    * @return 保存结果
    */
    @Operation(summary = "场地预约保存")
    @PutMapping
    public ResponseEntity<Zzah> save(@RequestBody Zzah entity) {
        Zzah newEntity = repository.save(entity);
        if(entity.getFile()!=null){
            entity.getFile().setTableId(String.valueOf(newEntity.getZzah01()));
            fileService.batchSave(entity.getFile());
        }
        return new ResponseEntity(newEntity, HttpStatus.OK);
    }

    /**
    * 场地预约删除
    * @param id 场地预约id值
    * @return 删除结果
    */
    @Operation(summary = "场地预约删除")
    @DeleteMapping("/{id}")
    public ResponseEntity delete(@PathVariable Long id) {
        repository.deleteById(id);
        return new ResponseEntity(HttpStatus.OK);
    }

    /**
    * 场地预约数据字典
    * @return 场地预约数据字典清单
    */
    /*
    @Operation(summary = "场地预约数据字典清单")
    @GetMapping(value = "/dictionary")
    public ResponseEntity dictionary() {
        return new ResponseEntity(repository.findAll()
            .stream()
            .map(entity -> new DictionaryDto(entity.getZzah01(), entity.getZzah02()))
            .collect(Collectors.toList()), HttpStatus.OK);
    }
    */
}
