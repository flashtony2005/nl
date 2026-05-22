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
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * <p>文章表 resource controller</p>
 *
 * @author: ${author}
 * @date: 2023-07-04 15:57:08
 */
@Tag(name = "文章表 resource controller")
@RestController
@RequestMapping(path = "/api/article")
public class ArticleResource {

    private FileService fileService;

    private ArticleRepository repository;

    private ArticleService service;

    @Autowired
    private ArticleCategoryMappingRepository articleCategoryMappingRepository;

    public ArticleResource(ArticleRepository repository, ArticleService service, FileService fileService) {
        this.repository = repository;
        this.service = service;
        this.fileService = fileService;
    }

    /**
     * 文章表列表
     * @param pageable 页信息
     * @param search 搜索条件
     * @return 文章表清单
     */
    @Operation(summary = "文章表列表")
    @RequestMapping(value = "/list", method = { RequestMethod.GET, RequestMethod.POST })
    public ResponseEntity<Page> list(@PageableDefault Pageable pageable, @SearchList List<SearchBean> search) {
        Page<Article> p = service.findAll(search, pageable);
        return new ResponseEntity(p, HttpStatus.OK);
    }

    /**
     * 文章表查询
     * @param id 文章表id值
     * @return 文章表信息
     */
    @Operation(summary = "文章表查询")
    @GetMapping("/{id}")
    public ResponseEntity<Article> get(@PathVariable Integer id) {
        Optional<Article> op = repository.findOneWithArticleCategorysById(id);
        return new ResponseEntity(op.orElseThrow(), HttpStatus.OK);
    }

    /**
     * 文章表保存
     * @param entity 文章表数据
     * @return 保存结果
     */
    @Operation(summary = "文章表保存")
    @PutMapping
    public ResponseEntity<Article> save(@RequestBody Article entity) {
        boolean isNew = (entity.getId() == null);
        if (isNew) {
            entity.setCreated(new Date());
        } else {
            entity.setModified(new Date());
        }
        Article newEntity = repository.save(entity);
        return new ResponseEntity(newEntity, HttpStatus.OK);
    }

    /**
     * 文章表删除
     * @param id 文章表id值
     * @return 删除结果
     */
    @Operation(summary = "文章表删除")
    @DeleteMapping("/{id}")
    public ResponseEntity delete(@PathVariable Integer id) {
        articleCategoryMappingRepository.deleteAllByArticleId(id);
        repository.deleteById(id);
        return new ResponseEntity(HttpStatus.OK);
    }

    /**
     * 文章表数据字典
     * @return 文章表数据字典清单
     */
    /*
    @Operation(summary = "文章表数据字典清单")
    @GetMapping(value = "/dictionary")
    public ResponseEntity dictionary() {
        return new ResponseEntity(repository.findAll()
            .stream()
            .map(entity -> new DictionaryDto(entity.getId(), entity.getArticle02()))
            .collect(Collectors.toList()), HttpStatus.OK);
    }
    */

    /**
     * 获取排列序号
     * @return 排列序号
     */
    @Operation(summary = "获取排列序号")
    @GetMapping("/getOrderNumber")
    public ResponseEntity<Integer> getOrderNumber() {
        Integer orderNumber = service.getOrderNumber();
        return new ResponseEntity(orderNumber, HttpStatus.OK);
    }
}
