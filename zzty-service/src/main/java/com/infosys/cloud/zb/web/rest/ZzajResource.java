package com.infosys.cloud.zb.web.rest;

import com.infosys.app.annotation.SearchList;
import com.infosys.app.bean.SearchBean;
import com.infosys.cloud.common.service.FileService;
import com.infosys.cloud.zb.domain.Zzaj;
import com.infosys.cloud.zb.repository.ZzajRepository;
import com.infosys.cloud.zb.service.ZzajService;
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
 * <p>场地建设 resource controller</p>
 *
 * @author: ${author}
 * @date: 2026-05-11 16:55:45
 */
@Tag(name = "场地建设 resource controller")
@RestController
@RequestMapping(path = "/api/zzaj")
public class ZzajResource {

    private FileService fileService;

    private ZzajRepository repository;

    private ZzajService service;

    public ZzajResource(ZzajRepository repository, ZzajService service, FileService fileService) {
        this.repository = repository;
        this.service = service;
        this.fileService = fileService;
    }

    /**
     * 场地建设列表
     * @param pageable 页信息
     * @param search 搜索条件
     * @return 场地建设清单
     */
    @Operation(summary = "场地建设列表")
    @RequestMapping(value = "/list", method = { RequestMethod.GET, RequestMethod.POST })
    public ResponseEntity<Page> list(@PageableDefault Pageable pageable, @SearchList List<SearchBean> search) {
        Page<Zzaj> p = service.findAll(search, pageable);
        return new ResponseEntity(p, HttpStatus.OK);
    }

    /**
     * 场地建设查询
     * @param id 场地建设id值
     * @return 场地建设信息
     */
    @Operation(summary = "场地建设查询")
    @GetMapping("/{id}")
    public ResponseEntity<Zzaj> get(@PathVariable Long id) {
        Optional<Zzaj> op = repository.findById(id);
        return new ResponseEntity(op.orElseThrow(), HttpStatus.OK);
    }

    /**
     * 场地建设保存
     * @param entity 场地建设数据
     * @return 保存结果
     */
    @Operation(summary = "场地建设保存")
    @PutMapping
    public ResponseEntity<Zzaj> save(@RequestBody Zzaj entity) {
        Zzaj newEntity = repository.save(entity);
        if (entity.getFile() != null) {
            entity.getFile().setTableId(String.valueOf(newEntity.getZzaj01()));
            fileService.batchSave(entity.getFile());
        }
        return new ResponseEntity(newEntity, HttpStatus.OK);
    }

    /**
     * 场地建设删除
     * @param id 场地建设id值
     * @return 删除结果
     */
    @Operation(summary = "场地建设删除")
    @DeleteMapping("/{id}")
    public ResponseEntity delete(@PathVariable Long id) {
        repository.deleteById(id);
        return new ResponseEntity(HttpStatus.OK);
    }
    /**
     * 场地建设数据字典
     * @return 场地建设数据字典清单
     */
    /*
    @Operation(summary = "场地建设数据字典清单")
    @GetMapping(value = "/dictionary")
    public ResponseEntity dictionary() {
        return new ResponseEntity(repository.findAll()
            .stream()
            .map(entity -> new DictionaryDto(entity.getZzaj01(), entity.getZzaj02()))
            .collect(Collectors.toList()), HttpStatus.OK);
    }
    */
}
