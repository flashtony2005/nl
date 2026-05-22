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
import java.util.Date;
import java.util.stream.Collectors;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * <p> resource controller</p>
 *
 * @author: ${author}
 * @date: 2023-11-04 09:02:28
 */
@Tag(name = " resource controller")
@RestController
@RequestMapping(path = "/api/reseverionrule")
public class ReseverionruleResource {

    private FileService fileService;

    private ReseverionruleRepository repository;

    private ReseverionruleService service;

    public ReseverionruleResource(ReseverionruleRepository repository, ReseverionruleService service, FileService fileService) {
        this.repository = repository;
        this.service = service;
        this.fileService = fileService;
    }

    /**
     * 列表
     * @param pageable 页信息
     * @param search 搜索条件
     * @return 清单
     */
    @Operation(summary = "列表")
    @RequestMapping(value = "/list", method = { RequestMethod.GET, RequestMethod.POST })
    public ResponseEntity<Page> list(@PageableDefault Pageable pageable, @SearchList List<SearchBean> search) {
        Page<Reseverionrule> p = service.findAll(search, pageable);
        return new ResponseEntity(p, HttpStatus.OK);
    }

    /**
     * 查询
     * @param id id值
     * @return 信息
     */
    @Operation(summary = "查询")
    @GetMapping("/{id}")
    public ResponseEntity<Reseverionrule> get(@PathVariable Long id) {
        Optional<Reseverionrule> op = repository.findById(id);
        return new ResponseEntity(op.orElseThrow(), HttpStatus.OK);
    }

    /**
     * 保存
     * @param entity 数据
     * @return 保存结果
     */
    @Operation(summary = "保存")
    @PutMapping
    public ResponseEntity<Reseverionrule> save(@RequestBody Reseverionrule entity) {
        Reseverionrule newEntity = repository.save(entity);
        if (entity.getFile() != null) {
            entity.getFile().setTableId(String.valueOf(newEntity.getId()));
            fileService.batchSave(entity.getFile());
        }
        return new ResponseEntity(newEntity, HttpStatus.OK);
    }

    /**
     * 删除
     * @param id id值
     * @return 删除结果
     */
    @Operation(summary = "删除")
    @DeleteMapping("/{id}")
    public ResponseEntity delete(@PathVariable Long id) {
        repository.deleteById(id);
        return new ResponseEntity(HttpStatus.OK);
    }
    /**
     * 数据字典
     * @return 数据字典清单
     */
    /*
    @Operation(summary = "数据字典清单")
    @GetMapping(value = "/dictionary")
    public ResponseEntity dictionary() {
        return new ResponseEntity(repository.findAll()
            .stream()
            .map(entity -> new DictionaryDto(entity.getId(), entity.getReseverionrule02()))
            .collect(Collectors.toList()), HttpStatus.OK);
    }
    */
}
