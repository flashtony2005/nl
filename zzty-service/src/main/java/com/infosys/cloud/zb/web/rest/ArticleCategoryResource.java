package com.infosys.cloud.zb.web.rest;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.infosys.app.annotation.SearchList;
import com.infosys.app.bean.SearchBean;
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
import org.springframework.util.CollectionUtils;
import org.springframework.web.bind.annotation.*;

/**
 * <p>文章分类表。标签、专题、类别等都属于category。 resource controller</p>
 *
 * @author: ${author}
 * @date: 2023-07-04 15:57:08
 */
@Tag(name = "文章分类表。标签、专题、类别等都属于category。 resource controller")
@RestController
@RequestMapping(path = "/api/article_category")
public class ArticleCategoryResource {

    private FileService fileService;

    private ArticleCategoryRepository repository;

    private ArticleCategoryService service;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private ArticleCategoryMappingRepository articleCategoryMappingRepository;

    @Autowired
    private MarkerCategoryMappingRepository markerCategoryMappingRepository;

    public ArticleCategoryResource(ArticleCategoryRepository repository, ArticleCategoryService service, FileService fileService) {
        this.repository = repository;
        this.service = service;
        this.fileService = fileService;
    }

    /**
     * 文章分类表。标签、专题、类别等都属于category。列表
     * @param pageable 页信息
     * @param search 搜索条件
     * @return 文章分类表。标签、专题、类别等都属于category。清单
     */
    @Operation(summary = "文章分类表。标签、专题、类别等都属于category。列表")
    @RequestMapping(value = "/list", method = { RequestMethod.GET, RequestMethod.POST })
    public ResponseEntity<Page> list(@PageableDefault Pageable pageable, @SearchList List<SearchBean> search) {
        Page<ArticleCategory> p = service.findAll(search, pageable);
        return new ResponseEntity(p, HttpStatus.OK);
    }

    /**
     * 文章分类表。标签、专题、类别等都属于category。查询
     * @param id 文章分类表。标签、专题、类别等都属于category。id值
     * @return 文章分类表。标签、专题、类别等都属于category。信息
     */
    @Operation(summary = "文章分类表。标签、专题、类别等都属于category。查询")
    @GetMapping("/{id}")
    public ResponseEntity<ArticleCategory> get(@PathVariable Integer id) throws JsonProcessingException {
        Optional<ArticleCategory> op = repository.findById(id);
        Map map = objectMapper.readValue(objectMapper.writeValueAsString(op), new TypeReference<>() {});
        ArticleCategory articleCategory = repository.findById(id).orElseThrow();
        if (articleCategory.getPid() != 0) {
            ArticleCategory articleCategory1 = repository.findById(articleCategory.getPid()).orElseThrow();
            map.put("fjfl", articleCategory1.getTitle());
        }
        List<Map> markerList = markerCategoryMappingRepository.getMarkerList(id);
        map.put("markerList", markerList);
        List<Map> articleList = articleCategoryMappingRepository.getArticleList(id);
        map.put("articleList", articleList);
        return new ResponseEntity(map, HttpStatus.OK);
    }

    /**
     * 文章分类表。标签、专题、类别等都属于category。保存
     * @param entity 文章分类表。标签、专题、类别等都属于category。数据
     * @return 保存结果
     */
    @Operation(summary = "文章分类表。标签、专题、类别等都属于category。保存")
    @PutMapping
    public ResponseEntity<ArticleCategory> save(@RequestBody ArticleCategorySto entity) {
        if (entity.getArticleCategory().getPid() == null) {
            entity.getArticleCategory().setPid(0);
        }
        boolean isNew = (entity.getArticleCategory().getId() == null);
        if (isNew) {
            entity.getArticleCategory().setCreated(new Date());
        } else {
            entity.getArticleCategory().setModified(new Date());
        }
        ArticleCategory newEntity = repository.save(entity.getArticleCategory());
        markerCategoryMappingRepository.deleteAllByCategoryId(newEntity.getId());
        articleCategoryMappingRepository.deleteAllByCategoryId(newEntity.getId());
        if (!CollectionUtils.isEmpty(entity.getData())) {
            markerCategoryMappingRepository.saveAll(
                entity
                    .getData()
                    .stream()
                    .map(markerCategoryMapping -> {
                        MarkerCategoryMapping markerCategoryMapping1 = markerCategoryMappingRepository.findByMarkerIdAndCategoryId(
                            markerCategoryMapping.getMarkerId(),
                            markerCategoryMapping.getCategoryId()
                        );
                        if (markerCategoryMapping1 == null) {
                            markerCategoryMapping1 = new MarkerCategoryMapping();
                            markerCategoryMapping1.setMarkerId(markerCategoryMapping.getMarkerId());
                            markerCategoryMapping1.setCategoryId(newEntity.getId());
                            markerCategoryMapping1.setOrderNum(markerCategoryMapping.getOrderNum());
                        }
                        markerCategoryMapping1.setOrderNum(markerCategoryMapping.getOrderNum());
                        return markerCategoryMapping1;
                    })
                    .collect(Collectors.toList())
            );
        }
        if (!CollectionUtils.isEmpty(entity.getDataArticle())) {
            articleCategoryMappingRepository.saveAll(
                entity
                    .getDataArticle()
                    .stream()
                    .map(articleCategoryMapping -> {
                        ArticleCategoryMapping articleCategoryMapping1 = articleCategoryMappingRepository.findByArticleIdAndCategoryId(
                            articleCategoryMapping.getArticleId(),
                            articleCategoryMapping.getCategoryId()
                        );
                        if (articleCategoryMapping1 == null) {
                            articleCategoryMapping1 = new ArticleCategoryMapping();
                            articleCategoryMapping1.setArticleId(articleCategoryMapping.getArticleId());
                            articleCategoryMapping1.setCategoryId(newEntity.getId());
                            articleCategoryMapping1.setOrderNum(articleCategoryMapping.getOrderNum());
                        }
                        articleCategoryMapping1.setOrderNum(articleCategoryMapping.getOrderNum());
                        return articleCategoryMapping1;
                    })
                    .collect(Collectors.toList())
            );
        }
        return new ResponseEntity(newEntity, HttpStatus.OK);
    }

    /**
     * 文章分类表。标签、专题、类别等都属于category。删除
     * @param id 文章分类表。标签、专题、类别等都属于category。id值
     * @return 删除结果
     */
    @Operation(summary = "文章分类表。标签、专题、类别等都属于category。删除")
    @DeleteMapping("/{id}")
    public ResponseEntity delete(@PathVariable Integer id) {
        articleCategoryMappingRepository.deleteAllByCategoryId(id);
        repository.deleteById(id);
        return new ResponseEntity(HttpStatus.OK);
    }

    /**
     * 文章分类表。标签、专题、类别等都属于category。数据字典
     * @return 文章分类表。标签、专题、类别等都属于category。数据字典清单
     */
    /*
    @Operation(summary = "文章分类表。标签、专题、类别等都属于category。数据字典清单")
    @GetMapping(value = "/dictionary")
    public ResponseEntity dictionary() {
        return new ResponseEntity(repository.findAll()
            .stream()
            .map(entity -> new DictionaryDto(entity.getId(), entity.getArticleCategory02()))
            .collect(Collectors.toList()), HttpStatus.OK);
    }
    */

    /**
     * 文章分类数据字典
     * @return
     */
    @Operation(summary = "文章分类数据字典")
    @GetMapping("/dictionary")
    public ResponseEntity<List<DictionaryDto>> getAsDictionary() {
        List<ArticleCategory> l = repository.findAll();
        List<DictionaryDto> result = l
            .stream()
            .map(category -> new DictionaryDto(category.getId().toString(), category.getTitle()))
            .collect(Collectors.toList());
        return new ResponseEntity(result, HttpStatus.OK);
    }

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
