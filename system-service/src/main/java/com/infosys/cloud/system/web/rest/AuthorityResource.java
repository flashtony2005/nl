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
 * <p>角色信息 resource controller</p>
 *
 * @author: ${author}
 * @date: 2021-05-19 10:09:00
 */
@Tag(name = "角色信息 resource controller")
@RestController
@RequestMapping(path = "/api/authority")
public class AuthorityResource {

    private AuthorityRepository repository;

    private AuthorityService service;

    public AuthorityResource(AuthorityRepository repository, AuthorityService service) {
        this.repository = repository;
        this.service = service;
    }

    /**
     * 角色信息列表
     * @param pageable
     * @param search
     * @return
     */
    @Operation(summary = "角色信息列表")
    @RequestMapping(value = "/list", method = { RequestMethod.GET, RequestMethod.POST })
    public ResponseEntity<Page> list(@PageableDefault Pageable pageable, @SearchList List<SearchBean> search) {
        Page<Authority> p = service.findAll(search, pageable);
        return new ResponseEntity(p, HttpStatus.OK);
    }

    /**
     * 角色信息查询
     * @param id
     * @return
     */
    @Operation(summary = "角色信息查询")
    @GetMapping("/{id}")
    public ResponseEntity<Authority> get(@PathVariable String id) {
        Optional<Authority> op = repository.findById(id);
        return new ResponseEntity(op.orElseThrow(), HttpStatus.OK);
    }

    /**
     * 角色信息保存
     * @param entity
     * @return
     */
    @Operation(summary = "角色信息保存")
    @PutMapping("/{id}")
    public ResponseEntity<Authority> save(@RequestBody Authority entity) {
        Authority authority = repository.findById(entity.getName()).orElse(entity);
        authority.setName(entity.getName());
        authority.setDescription(entity.getDescription());
        Authority newEntity = repository.save(authority);
        return new ResponseEntity(newEntity, HttpStatus.OK);
    }

    /**
     * 角色信息删除
     * @param id
     * @return
     */
    @Operation(summary = "角色信息删除")
    @DeleteMapping("/{id}")
    public ResponseEntity delete(@PathVariable String id) {
        repository.deleteById(id);
        return new ResponseEntity(HttpStatus.OK);
    }

    /**
     * 角色数据字典
     * @return
     */
    @Operation(summary = "角色数据字典")
    @GetMapping("/dictionary")
    public ResponseEntity<List<DictionaryDto>> getAsDictionary() {
        List<DictionaryDto> result = repository
            .findAll()
            .stream()
            .map(category -> new DictionaryDto(category.getName(), category.getDescription()))
            .collect(Collectors.toList());
        return new ResponseEntity(result, HttpStatus.OK);
    }
}
