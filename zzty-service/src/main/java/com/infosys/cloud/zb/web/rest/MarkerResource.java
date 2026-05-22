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
import java.util.*;
import java.util.stream.Collectors;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * <p>标示点 resource controller</p>
 *
 * @author: ${author}
 * @date: 2023-04-24 17:03:02
 */
@Tag(name = "标示点 resource controller")
@RestController
@RequestMapping(path = "/api/marker")
public class MarkerResource {

    private FileService fileService;

    private MarkerRepository repository;

    private MarkerService service;

    public MarkerResource(MarkerRepository repository, MarkerService service, FileService fileService) {
        this.repository = repository;
        this.service = service;
        this.fileService = fileService;
    }

    /**
     * 标示点列表
     * @param pageable 页信息
     * @param search 搜索条件
     * @return 标示点清单
     */
    @Operation(summary = "标示点列表")
    @RequestMapping(value = "/list", method = { RequestMethod.GET, RequestMethod.POST })
    public ResponseEntity<Page> list(@PageableDefault Pageable pageable, @SearchList List<SearchBean> search) {
        Page<Marker> p = service.findAll(search, pageable);
        return new ResponseEntity(p, HttpStatus.OK);
    }

    /**
     * 标示点查询
     * @param id 标示点id值
     * @return 标示点信息
     */
    @Operation(summary = "标示点查询")
    @GetMapping("/{id}")
    public ResponseEntity<Marker> get(@PathVariable Long id) {
        Optional<Marker> op = repository.findById(id);
        return new ResponseEntity(op.orElseThrow(), HttpStatus.OK);
    }

    /**
     * 标示点保存
     * @param entity 标示点数据
     * @return 保存结果
     */
    @Operation(summary = "标示点保存")
    @PutMapping
    public ResponseEntity<Marker> save(@RequestBody Marker entity) {
        Marker newEntity = repository.save(entity);
        /*if (entity.getFile() != null) {
            entity.getFile().setTableId(String.valueOf(newEntity.getId()));
            fileService.batchSave(entity.getFile());
        }*/
        return new ResponseEntity(newEntity, HttpStatus.OK);
    }

    /**
     * 标示点删除
     * @param id 标示点id值
     * @return 删除结果
     */
    @Operation(summary = "标示点删除")
    @DeleteMapping("/{id}")
    public ResponseEntity delete(@PathVariable Long id) {
        repository.deleteById(id);
        return new ResponseEntity(HttpStatus.OK);
    }
    /**
     * 标示点数据字典
     * @return 标示点数据字典清单
     */
    /*
    @Operation(summary = "标示点数据字典清单")
    @GetMapping(value = "/dictionary")
    public ResponseEntity dictionary() {
        return new ResponseEntity(repository.findAll()
            .stream()
            .map(entity -> new DictionaryDto(entity.getId(), entity.getMarker02()))
            .collect(Collectors.toList()), HttpStatus.OK);
    }
    */
}
