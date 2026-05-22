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
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;

/**
 * <p>企业信息 resource controller</p>
 *
 * @author: ${author}
 * @date: 2021-06-17 10:46:04
 */
@Tag(name = "企业信息 resource controller")
@RestController
@RequestMapping(path = "/api/enterprise")
public class EnterpriseResource {

    private EnterpriseRepository repository;

    private EnterpriseService service;

    public EnterpriseResource(EnterpriseRepository repository, EnterpriseService service) {
        this.repository = repository;
        this.service = service;
    }

    /**
     * 企业信息列表
     * @param pageable
     * @param search
     * @return
     */
    @Operation(summary = "企业信息列表")
    @RequestMapping(value = "/list", method = { RequestMethod.GET, RequestMethod.POST })
    public ResponseEntity<Page> list(@PageableDefault Pageable pageable, @SearchList List<SearchBean> search) {
        Page<Enterprise> p = service.findAll(search, pageable);
        return new ResponseEntity(p, HttpStatus.OK);
    }

    /**
     * 企业注册列表
     * @param pageable
     * @param search
     * @return
     */
    @Operation(summary = "企业注册列表")
    @RequestMapping(value = "/register/list", method = { RequestMethod.GET, RequestMethod.POST })
    public ResponseEntity<Page> regsterList(@PageableDefault Pageable pageable, @SearchList List<SearchBean> search) {
        Page<Map> p = service.findAllRegster(search, pageable);
        return new ResponseEntity(p, HttpStatus.OK);
    }

    /**
     * 企业预登记列表
     * @param pageable
     * @param search
     * @return
     */
    @Operation(summary = "企业预登记列表")
    @RequestMapping(value = "/preRegister/list", method = { RequestMethod.GET, RequestMethod.POST })
    public ResponseEntity<Page> preRegsterList(@PageableDefault Pageable pageable, @SearchList List<SearchBean> search) {
        Page<Map> p = service.findAllPreRegster(search, pageable);
        return new ResponseEntity(p, HttpStatus.OK);
    }

    /**
     * 企业信息查询列表
     * @param pageable
     * @param search
     * @return
     */
    @Operation(summary = "企业信息查询列表")
    @RequestMapping(value = "/query/list", method = { RequestMethod.GET, RequestMethod.POST })
    public ResponseEntity<Page> queryList(@PageableDefault Pageable pageable, @SearchList List<SearchBean> search) {
        Page<Map> p = service.findAllQuery(search, pageable);
        return new ResponseEntity(p, HttpStatus.OK);
    }

    /**
     * 企业信息查询
     * @param id
     * @return
     */
    @Operation(summary = "企业信息查询")
    @GetMapping("/{id}")
    public ResponseEntity<Enterprise> get(@PathVariable Long id) {
        Optional<Enterprise> op = repository.findById(id);
        return new ResponseEntity(op.orElseThrow(), HttpStatus.OK);
    }

    /**
     * 企业信息保存
     * @param entity
     * @return
     */
    @Operation(summary = "企业信息保存")
    @PutMapping("/{id}")
    public ResponseEntity<Enterprise> save(@RequestBody Enterprise entity) {
        Enterprise newEntity = repository.save(entity);
        return new ResponseEntity(newEntity, HttpStatus.OK);
    }

    /**
     * 企业信息删除
     * @param id
     * @return
     */
    @Operation(summary = "企业信息删除")
    @DeleteMapping("/{id}")
    public ResponseEntity delete(@PathVariable Long id) {
        repository.deleteById(id);
        return new ResponseEntity(HttpStatus.OK);
    }

    /**
     * 企业信息数据字典
     * @return
     */
    @Operation(summary = "企业信息数据字典")
    @GetMapping("/dictionary")
    public ResponseEntity<List<DictionaryDto>> getAsDictionary(@RequestParam(required = false) String type) {
        List<Enterprise> l = repository.findAllByStateTrueOrderById();
        if (!StringUtils.isEmpty(type)) {
            l = l.stream().filter(enterprise -> enterprise.getType().equals(type)).collect(Collectors.toList());
        }
        List<DictionaryDto> result = l
            .stream()
            .map(enterprise -> new DictionaryDto(enterprise.getId(), enterprise.getName()))
            .collect(Collectors.toList());
        return new ResponseEntity(result, HttpStatus.OK);
    }
}
