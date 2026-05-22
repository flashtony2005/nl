package com.infosys.cloud.develop.web.rest;

import com.infosys.app.annotation.SearchList;
import com.infosys.app.bean.SearchBean;
import com.infosys.cloud.develop.domain.*;
import com.infosys.cloud.develop.repository.*;
import com.infosys.cloud.develop.service.*;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;
import org.apache.commons.lang3.StringUtils;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * <p>表字段数据字典配置 resource controller</p>
 *
 * @author: ${author}
 * @date: 2022-03-26 09:32:17
 */
@Tag(name = "表字段数据字典配置 resource controller")
@RestController
@RequestMapping(path = "/api/field_dictionary")
public class FieldDictionaryResource {

    private FieldDictionaryRepository repository;

    private FieldDictionaryService service;

    public FieldDictionaryResource(FieldDictionaryRepository repository, FieldDictionaryService service) {
        this.repository = repository;
        this.service = service;
    }

    /**
     * 表字段数据字典配置列表
     * @param pageable 页信息
     * @param search 搜索条件
     * @return 表字段数据字典配置清单
     */
    @Operation(summary = "表字段数据字典配置列表")
    @RequestMapping(value = "/list", method = { RequestMethod.GET, RequestMethod.POST })
    public ResponseEntity<Page> list(@PageableDefault Pageable pageable, @SearchList List<SearchBean> search) {
        Page<FieldDictionary> p = service.findAll(search, pageable);
        return new ResponseEntity(p, HttpStatus.OK);
    }

    /**
     * 表字段数据字典配置查询
     * @param id 表字段数据字典配置id值
     * @return 表字段数据字典配置信息
     */
    @Operation(summary = "表字段数据字典配置查询")
    @GetMapping("/{id}")
    public ResponseEntity<FieldDictionary> get(@PathVariable Integer id) {
        Optional<FieldDictionary> op = repository.findById(id);
        return new ResponseEntity(op.orElseThrow(), HttpStatus.OK);
    }

    /**
     * 表字段数据字典配置保存
     * @param entity 表字段数据字典配置数据
     * @return 保存结果
     */
    @Operation(summary = "表字段数据字典配置保存")
    @PutMapping
    public ResponseEntity<FieldDictionary> save(@RequestBody FieldDictionary entity) {
        FieldDictionary newEntity = repository.save(entity);
        return new ResponseEntity(newEntity, HttpStatus.OK);
    }

    /**
     * 表字段数据字典配置删除
     * @param id 表字段数据字典配置id值
     * @return 删除结果
     */
    @Operation(summary = "表字段数据字典配置删除")
    @DeleteMapping("/{id}")
    public ResponseEntity delete(@PathVariable Integer id) {
        repository.deleteById(id);
        return new ResponseEntity(HttpStatus.OK);
    }

    /**
     * 按表查询字段数据
     * @param table
     * @return
     */
    @Operation(summary = "按表查询字段数据")
    @GetMapping("/{table}/fields")
    public ResponseEntity getAllByTable(@PathVariable String table) {
        return new ResponseEntity(repository.findAllByTableNameOrderByFieldName(table), HttpStatus.OK);
    }

    /**
     * 数据字典清单
     * @return
     */
    @Operation(summary = "数据字典清单")
    @GetMapping("/dictionary-catalog")
    public ResponseEntity allDictionaryCatalog() {
        return new ResponseEntity(service.findAllDictionaryCatalog(), HttpStatus.OK);
    }

    /**
     * 表字段数据字典配置批量保存
     * @param entities 表字段数据字典配置数据
     * @return 保存结果
     */
    @Operation(summary = "表字段数据字典配置批量保存")
    @PutMapping("/save/batch")
    public ResponseEntity saveBatch(@RequestBody List<FieldDictionary> entities) {
        repository.saveAll(
            entities
                .stream()
                .filter(fieldDictionary ->
                    StringUtils.isNotEmpty(fieldDictionary.getDictionaryCatalog()) ||
                    StringUtils.isNotEmpty(fieldDictionary.getUrl()) ||
                    StringUtils.isNotEmpty(fieldDictionary.getData())
                )
                .collect(Collectors.toList())
        );
        repository.deleteAll(
            entities
                .stream()
                .filter(fieldDictionary ->
                    fieldDictionary.getId() != null &&
                    StringUtils.isEmpty(fieldDictionary.getDictionaryCatalog()) &&
                    StringUtils.isEmpty(fieldDictionary.getUrl()) &&
                    StringUtils.isEmpty(fieldDictionary.getData())
                )
                .collect(Collectors.toList())
        );
        return new ResponseEntity(HttpStatus.OK);
    }
}
