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
 * <p>文章和分类的多对多关系表 resource controller</p>
 *
 * @author: ${author}
 * @date: 2023-07-04 15:57:08
 */
@Tag(name = "文章和分类的多对多关系表 resource controller")
@RestController
@RequestMapping(path = "/api/article_category_mapping")
public class ArticleCategoryMappingResource {

    private FileService fileService;

    private ArticleCategoryMappingRepository repository;

    private ArticleCategoryMappingService service;

    public ArticleCategoryMappingResource(
        ArticleCategoryMappingRepository repository,
        ArticleCategoryMappingService service,
        FileService fileService
    ) {
        this.repository = repository;
        this.service = service;
        this.fileService = fileService;
    }

    /**
     * 文章和分类的多对多关系表列表
     * @param pageable 页信息
     * @param search 搜索条件
     * @return 文章和分类的多对多关系表清单
     */
    @Operation(summary = "文章和分类的多对多关系表列表")
    @RequestMapping(value = "/list", method = { RequestMethod.GET, RequestMethod.POST })
    public ResponseEntity<Page> list(@PageableDefault Pageable pageable, @SearchList List<SearchBean> search) {
        Page<ArticleCategoryMapping> p = service.findAll(search, pageable);
        return new ResponseEntity(p, HttpStatus.OK);
    }

    /**
     * 文章和分类的多对多关系表查询
     * @param id 文章和分类的多对多关系表id值
     * @return 文章和分类的多对多关系表信息
     */
    @Operation(summary = "文章和分类的多对多关系表查询")
    @GetMapping("/{id}")
    public ResponseEntity<ArticleCategoryMapping> get(@PathVariable Integer id) {
        Optional<ArticleCategoryMapping> op = repository.findById(id);
        return new ResponseEntity(op.orElseThrow(), HttpStatus.OK);
    }

    /**
     * 文章和分类的多对多关系表保存
     * @param entity 文章和分类的多对多关系表数据
     * @return 保存结果
     */
    @Operation(summary = "文章和分类的多对多关系表保存")
    @PutMapping
    public ResponseEntity<ArticleCategoryMapping> save(@RequestBody ArticleCategoryMapping entity) {
        ArticleCategoryMapping newEntity = repository.save(entity);
        if (entity.getFile() != null) {
            entity.getFile().setTableId(String.valueOf(newEntity.getArticleId()));
            fileService.batchSave(entity.getFile());
        }
        return new ResponseEntity(newEntity, HttpStatus.OK);
    }

    /**
     * 文章和分类的多对多关系表删除
     * @param id 文章和分类的多对多关系表id值
     * @return 删除结果
     */
    @Operation(summary = "文章和分类的多对多关系表删除")
    @DeleteMapping("/{id}")
    public ResponseEntity delete(@PathVariable Integer id) {
        repository.deleteById(id);
        return new ResponseEntity(HttpStatus.OK);
    }
    /**
     * 文章和分类的多对多关系表数据字典
     * @return 文章和分类的多对多关系表数据字典清单
     */
    /*
    @Operation(summary = "文章和分类的多对多关系表数据字典清单")
    @GetMapping(value = "/dictionary")
    public ResponseEntity dictionary() {
        return new ResponseEntity(repository.findAll()
            .stream()
            .map(entity -> new DictionaryDto(entity.getArticleId(), entity.getArticleCategoryMapping02()))
            .collect(Collectors.toList()), HttpStatus.OK);
    }
    */
}
