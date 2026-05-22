package com.infosys.cloud.zb.web.rest;

import java.math.BigDecimal;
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
 * <p>农场研学 resource controller</p>
 *
 * @author: ${author}
 * @date: 2026-05-11 16:55:45
 */
@Tag(name = "农场研学 resource controller")
@RestController
@RequestMapping(path = "/api/zzac")
public class ZzacResource {

    private FileService fileService;

    private ZzacRepository repository;

    private ZzacService service;

    public ZzacResource(ZzacRepository repository,ZzacService service, FileService fileService) {
        this.repository = repository;
        this.service = service;
        this.fileService = fileService;
    }

    /**
    * 农场研学列表
    * @param pageable 页信息
    * @param search 搜索条件
    * @return 农场研学清单
    */
    @Operation(summary = "农场研学列表")
    @RequestMapping(value = "/list", method = {RequestMethod.GET,RequestMethod.POST})
    public ResponseEntity<Page> list(@PageableDefault Pageable pageable, @SearchList List<SearchBean> search) {
        Page<Zzac> p = service.findAll(search, pageable);
        return new ResponseEntity(p, HttpStatus.OK);
    }

    /**
    * 农场研学查询
    * @param id 农场研学id值
    * @return 农场研学信息
    */
    @Operation(summary = "农场研学查询")
    @GetMapping("/{id}")
    public ResponseEntity<Zzac> get(@PathVariable Long id) {
        Optional<Zzac> op = repository.findById(id);
        return new ResponseEntity(op.orElseThrow(), HttpStatus.OK);
    }

    /**
    * 农场研学保存
    * @param entity 农场研学数据
    * @return 保存结果
    */
    @Operation(summary = "农场研学保存")
    @PutMapping
    public ResponseEntity<Zzac> save(@RequestBody Zzac entity) {
        Zzac newEntity = repository.save(entity);
        if(entity.getFile()!=null){
            entity.getFile().setTableId(String.valueOf(newEntity.getZzac01()));
            fileService.batchSave(entity.getFile());
        }
        return new ResponseEntity(newEntity, HttpStatus.OK);
    }

    /**
    * 农场研学删除
    * @param id 农场研学id值
    * @return 删除结果
    */
    @Operation(summary = "农场研学删除")
    @DeleteMapping("/{id}")
    public ResponseEntity delete(@PathVariable Long id) {
        repository.deleteById(id);
        return new ResponseEntity(HttpStatus.OK);
    }

    /**
    * 农场研学数据字典
    * @return 农场研学数据字典清单
    */
    /*
    @Operation(summary = "农场研学数据字典清单")
    @GetMapping(value = "/dictionary")
    public ResponseEntity dictionary() {
        return new ResponseEntity(repository.findAll()
            .stream()
            .map(entity -> new DictionaryDto(entity.getZzac01(), entity.getZzac02()))
            .collect(Collectors.toList()), HttpStatus.OK);
    }
    */
}
