package com.infosys.cloud.zb.web.rest;

import java.util.Date;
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
 * <p>企业简介 resource controller</p>
 *
 * @author: ${author}
 * @date: 2026-05-11 16:55:45
 */
@Tag(name = "企业简介 resource controller")
@RestController
@RequestMapping(path = "/api/zzai")
public class ZzaiResource {

    private FileService fileService;

    private ZzaiRepository repository;

    private ZzaiService service;

    public ZzaiResource(ZzaiRepository repository,ZzaiService service, FileService fileService) {
        this.repository = repository;
        this.service = service;
        this.fileService = fileService;
    }

    /**
    * 企业简介列表
    * @param pageable 页信息
    * @param search 搜索条件
    * @return 企业简介清单
    */
    @Operation(summary = "企业简介列表")
    @RequestMapping(value = "/list", method = {RequestMethod.GET,RequestMethod.POST})
    public ResponseEntity<Page> list(@PageableDefault Pageable pageable, @SearchList List<SearchBean> search) {
        Page<Zzai> p = service.findAll(search, pageable);
        return new ResponseEntity(p, HttpStatus.OK);
    }

    /**
    * 企业简介查询
    * @param id 企业简介id值
    * @return 企业简介信息
    */
    @Operation(summary = "企业简介查询")
    @GetMapping("/{id}")
    public ResponseEntity<Zzai> get(@PathVariable Long id) {
        Optional<Zzai> op = repository.findById(id);
        return new ResponseEntity(op.orElseThrow(), HttpStatus.OK);
    }

    /**
    * 企业简介保存
    * @param entity 企业简介数据
    * @return 保存结果
    */
    @Operation(summary = "企业简介保存")
    @PutMapping
    public ResponseEntity<Zzai> save(@RequestBody Zzai entity) {
        Zzai newEntity = repository.save(entity);
        if(entity.getFile()!=null){
            entity.getFile().setTableId(String.valueOf(newEntity.getZzai01()));
            fileService.batchSave(entity.getFile());
        }
        return new ResponseEntity(newEntity, HttpStatus.OK);
    }

    /**
    * 企业简介删除
    * @param id 企业简介id值
    * @return 删除结果
    */
    @Operation(summary = "企业简介删除")
    @DeleteMapping("/{id}")
    public ResponseEntity delete(@PathVariable Long id) {
        repository.deleteById(id);
        return new ResponseEntity(HttpStatus.OK);
    }

    /**
    * 企业简介数据字典
    * @return 企业简介数据字典清单
    */
    /*
    @Operation(summary = "企业简介数据字典清单")
    @GetMapping(value = "/dictionary")
    public ResponseEntity dictionary() {
        return new ResponseEntity(repository.findAll()
            .stream()
            .map(entity -> new DictionaryDto(entity.getZzai01(), entity.getZzai02()))
            .collect(Collectors.toList()), HttpStatus.OK);
    }
    */
}
