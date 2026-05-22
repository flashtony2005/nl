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
 * <p>用户预定表 resource controller</p>
 *
 * @author: ${author}
 * @date: 2023-11-04 09:02:28
 */
@Tag(name = "用户预定表 resource controller")
@RestController
@RequestMapping(path = "/api/usereservation")
public class UsereservationResource {

    private FileService fileService;

    private UsereservationRepository repository;

    private UsereservationService service;

    public UsereservationResource(UsereservationRepository repository, UsereservationService service, FileService fileService) {
        this.repository = repository;
        this.service = service;
        this.fileService = fileService;
    }

    /**
     * 用户预定表列表
     * @param pageable 页信息
     * @param search 搜索条件
     * @return 用户预定表清单
     */
    @Operation(summary = "用户预定表列表")
    @RequestMapping(value = "/list", method = { RequestMethod.GET, RequestMethod.POST })
    public ResponseEntity<Page> list(@PageableDefault Pageable pageable, @SearchList List<SearchBean> search) {
        Page<Usereservation> p = service.findAll(search, pageable);
        return new ResponseEntity(p, HttpStatus.OK);
    }

    /**
     * 用户预定表查询
     * @param id 用户预定表id值
     * @return 用户预定表信息
     */
    @Operation(summary = "用户预定表查询")
    @GetMapping("/{id}")
    public ResponseEntity<Usereservation> get(@PathVariable Long id) {
        Optional<Usereservation> op = repository.findById(id);
        return new ResponseEntity(op.orElseThrow(), HttpStatus.OK);
    }

    /**
     * 用户预定表保存
     * @param entity 用户预定表数据
     * @return 保存结果
     */
    @Operation(summary = "用户预定表保存")
    @PutMapping
    public ResponseEntity<Usereservation> save(@RequestBody Usereservation entity) {
        Usereservation newEntity = repository.save(entity);
        if (entity.getFile() != null) {
            entity.getFile().setTableId(String.valueOf(newEntity.getId()));
            fileService.batchSave(entity.getFile());
        }
        return new ResponseEntity(newEntity, HttpStatus.OK);
    }

    /**
     * 用户预定表删除
     * @param id 用户预定表id值
     * @return 删除结果
     */
    @Operation(summary = "用户预定表删除")
    @DeleteMapping("/{id}")
    public ResponseEntity delete(@PathVariable Long id) {
        repository.deleteById(id);
        return new ResponseEntity(HttpStatus.OK);
    }
    /**
     * 用户预定表数据字典
     * @return 用户预定表数据字典清单
     */
    /*
    @Operation(summary = "用户预定表数据字典清单")
    @GetMapping(value = "/dictionary")
    public ResponseEntity dictionary() {
        return new ResponseEntity(repository.findAll()
            .stream()
            .map(entity -> new DictionaryDto(entity.getId(), entity.getUsereservation02()))
            .collect(Collectors.toList()), HttpStatus.OK);
    }
    */
}
