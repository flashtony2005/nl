package com.infosys.cloud.system.web.rest;

import com.infosys.app.annotation.SearchList;
import com.infosys.app.bean.SearchBean;
import com.infosys.app.jdbc.Criteria;
import com.infosys.app.service.dto.DictionaryDto;
import com.infosys.cloud.system.domain.*;
import com.infosys.cloud.system.repository.*;
import com.infosys.cloud.system.service.*;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * <p>子系统 resource controller</p>
 *
 * @author: ${author}
 * @date: 2021-05-17 11:07:33
 */
@Tag(name = "子系统 resource controller")
@RestController
@RequestMapping(path = "/api/subsystem")
public class SubsystemResource {

    private SubsystemRepository repository;

    private SubsystemService service;

    public SubsystemResource(SubsystemRepository repository, SubsystemService service) {
        this.repository = repository;
        this.service = service;
    }

    /**
     * 子系统列表
     * @param pageable
     * @param search
     * @return
     */
    @Operation(summary = "子系统列表")
    @RequestMapping(value = "/list", method = { RequestMethod.GET, RequestMethod.POST })
    public ResponseEntity<Page> list(@PageableDefault Pageable pageable, @SearchList List<SearchBean> search) {
        Page<Subsystem> p = service.findAll(search, pageable);
        return new ResponseEntity(p, HttpStatus.OK);
    }

    /**
     * 子系统查询
     * @param id
     * @return
     */
    @Operation(summary = "子系统查询")
    @GetMapping("/{id}")
    public ResponseEntity<Subsystem> get(@PathVariable Integer id) {
        Optional<Subsystem> op = repository.findById(id);
        return new ResponseEntity(op.orElseThrow(), HttpStatus.OK);
    }

    /**
     * 子系统保存
     * @param entity
     * @return
     */
    @Operation(summary = "子系统保存")
    @PutMapping("/{id}")
    public ResponseEntity<Subsystem> save(@RequestBody Subsystem entity) {
        Subsystem newEntity = repository.save(entity);
        return new ResponseEntity(newEntity, HttpStatus.OK);
    }

    /**
     * 子系统删除
     * @param id
     * @return
     */
    @Operation(summary = "子系统删除")
    @DeleteMapping("/{id}")
    public ResponseEntity delete(@PathVariable Integer id) {
        repository.deleteById(id);
        return new ResponseEntity(HttpStatus.OK);
    }

    /**
     * 子系统数据字典
     * @return
     */
    @Operation(summary = "子系统数据字典")
    @GetMapping("/dictionary")
    public ResponseEntity<List<DictionaryDto>> getAsDictionary() {
        List<DictionaryDto> result = repository
            .findAllByOrderBySort()
            .stream()
            .map(category -> new DictionaryDto(category.getId(), category.getText()))
            .collect(Collectors.toList());
        return new ResponseEntity(result, HttpStatus.OK);
    }
}
