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
 * <p>首页图片或视频 resource controller</p>
 *
 * @author: ${author}
 * @date: 2026-05-09 11:19:57
 */
@Tag(name = "首页图片或视频 resource controller")
@RestController
@RequestMapping(path = "/api/zzaa")
public class ZzaaResource {

    private FileService fileService;

    private ZzaaRepository repository;

    private ZzaaService service;

    public ZzaaResource(ZzaaRepository repository,ZzaaService service, FileService fileService) {
        this.repository = repository;
        this.service = service;
        this.fileService = fileService;
    }

    /**
    * 首页图片或视频列表
    * @param pageable 页信息
    * @param search 搜索条件
    * @return 首页图片或视频清单
    */
    @Operation(summary = "首页图片或视频列表")
    @RequestMapping(value = "/list", method = {RequestMethod.GET,RequestMethod.POST})
    public ResponseEntity<Page> list(@PageableDefault Pageable pageable, @SearchList List<SearchBean> search) {
        Page<Zzaa> p = service.findAll(search, pageable);
        return new ResponseEntity(p, HttpStatus.OK);
    }

    /**
    * 首页图片或视频查询
    * @param id 首页图片或视频id值
    * @return 首页图片或视频信息
    */
    @Operation(summary = "首页图片或视频查询")
    @GetMapping("/{id}")
    public ResponseEntity<Zzaa> get(@PathVariable Long id) {
        Optional<Zzaa> op = repository.findById(id);
        return new ResponseEntity(op.orElseThrow(), HttpStatus.OK);
    }

    /**
    * 首页图片或视频保存
    * @param entity 首页图片或视频数据
    * @return 保存结果
    */
    @Operation(summary = "首页图片或视频保存")
    @PutMapping
    public ResponseEntity<Zzaa> save(@RequestBody Zzaa entity) {
        Zzaa newEntity = repository.save(entity);
        if(entity.getFile()!=null){
            entity.getFile().setTableId(String.valueOf(newEntity.getZzaa01()));
            fileService.batchSave(entity.getFile());
        }
        return new ResponseEntity(newEntity, HttpStatus.OK);
    }

    /**
    * 首页图片或视频删除
    * @param id 首页图片或视频id值
    * @return 删除结果
    */
    @Operation(summary = "首页图片或视频删除")
    @DeleteMapping("/{id}")
    public ResponseEntity delete(@PathVariable Long id) {
        repository.deleteById(id);
        return new ResponseEntity(HttpStatus.OK);
    }

    /**
    * 首页图片或视频数据字典
    * @return 首页图片或视频数据字典清单
    */
    /*
    @Operation(summary = "首页图片或视频数据字典清单")
    @GetMapping(value = "/dictionary")
    public ResponseEntity dictionary() {
        return new ResponseEntity(repository.findAll()
            .stream()
            .map(entity -> new DictionaryDto(entity.getZzaa01(), entity.getZzaa02()))
            .collect(Collectors.toList()), HttpStatus.OK);
    }
    */
}
