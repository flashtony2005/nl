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
import java.util.*;
import java.util.stream.Collectors;
import org.apache.commons.lang3.StringUtils;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * <p>部门信息 resource controller</p>
 *
 * @author: ${author}
 * @date: 2021-06-17 10:46:04
 */
@Tag(name = "部门信息 resource controller")
@RestController
@RequestMapping(path = "/api/department")
public class DepartmentResource {

    private DepartmentRepository repository;

    private DepartmentService service;

    public DepartmentResource(DepartmentRepository repository, DepartmentService service) {
        this.repository = repository;
        this.service = service;
    }

    /**
     * 部门信息列表
     * @param pageable
     * @param search
     * @return
     */
    @Operation(summary = "部门信息列表")
    @RequestMapping(value = "/list", method = { RequestMethod.GET, RequestMethod.POST })
    public ResponseEntity<Page> list(@PageableDefault Pageable pageable, @SearchList List<SearchBean> search) {
        Page<Department> p = service.findAll(search, pageable);
        return new ResponseEntity(p, HttpStatus.OK);
    }

    /**
     * 部门信息查询
     * @param id
     * @return
     */
    @Operation(summary = "部门信息查询")
    @GetMapping("/{id}")
    public ResponseEntity<Department> get(@PathVariable Long id) {
        Optional<Department> op = repository.findById(id);
        return new ResponseEntity(op.orElseThrow(), HttpStatus.OK);
    }

    /**
     * 部门信息保存
     * @param entity
     * @return
     */
    @Operation(summary = "部门信息保存")
    @PutMapping("/{id}")
    public ResponseEntity<Department> save(@RequestBody Department entity) {
        Department newEntity = repository.save(entity);
        return new ResponseEntity(newEntity, HttpStatus.OK);
    }

    /**
     * 部门信息删除
     * @param id
     * @return
     */
    @Operation(summary = "部门信息删除")
    @DeleteMapping("/{id}")
    public ResponseEntity delete(@PathVariable Long id) {
        repository.deleteById(id);
        return new ResponseEntity(HttpStatus.OK);
    }

    /**
     * 部门信息数据字典
     * @return
     */
    @Operation(summary = "部门信息数据字典")
    @GetMapping("/dictionary")
    public ResponseEntity<List<DictionaryDto>> getAsDictionary() {
        List<Department> l = repository.findAllByStateTrueOrderById();
        Map<Long, List<Department>> parents = new HashMap();
        l.stream().forEach(department -> parents.put(department.getId(), findParents(department, l)));
        List<DictionaryDto> result = l
            .stream()
            .map(enterprise ->
                new DictionaryDto(
                    enterprise.getId(),
                    StringUtils.repeat("  ", parents.get(enterprise.getId()).size()) + enterprise.getName()
                )
            )
            .collect(Collectors.toList());
        return new ResponseEntity(result, HttpStatus.OK);
    }

    /**
     * 部门信息数据字典
     * @return
     */
    @Operation(summary = "部门信息数据字典")
    @RequestMapping(value = "/dictionary/{type}", method = { RequestMethod.GET, RequestMethod.POST })
    public ResponseEntity<List<DictionaryDto>> getAsDictionary(@PathVariable Integer type) {
        List<Department> l = repository.findAllByTypeAndStateTrueOrderById(type);
        Map<Long, List<Department>> parents = new HashMap();
        l.stream().forEach(department -> parents.put(department.getId(), findParents(department, l)));
        List<DictionaryDto> result = l
            .stream()
            .map(enterprise ->
                new DictionaryDto(
                    enterprise.getId(),
                    StringUtils.repeat("  ", parents.get(enterprise.getId()).size()) + enterprise.getName()
                )
            )
            .collect(Collectors.toList());
        return new ResponseEntity(result, HttpStatus.OK);
    }

    private static List<Department> findParents(Department department, List<Department> all) {
        List<Department> l = new ArrayList<>();
        if (department.getParentDepartment() == null) {
            return l;
        }
        Optional<Department> parent = all
            .stream()
            .filter(d -> department.getParentDepartment().longValue() == d.getId().longValue())
            .findFirst();
        parent.ifPresent(p -> {
            l.add(p);
            l.addAll(findParents(p, all));
        });
        return l;
    }
}
