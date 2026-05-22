package com.infosys.cloud.system.web.rest;

import com.infosys.app.annotation.SearchList;
import com.infosys.app.bean.SearchBean;
import com.infosys.app.jdbc.Criteria;
import com.infosys.app.service.dto.DictionaryDto;
import com.infosys.cloud.system.domain.*;
import com.infosys.cloud.system.domain.Dictionary;
import com.infosys.cloud.system.repository.*;
import com.infosys.cloud.system.service.*;
import com.infosys.cloud.system.web.sto.DistionarySto;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.annotation.security.PermitAll;
import java.util.*;
import java.util.stream.Collectors;
import org.springframework.boot.web.client.RestTemplateBuilder;
import org.springframework.cache.CacheManager;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.util.CollectionUtils;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;

/**
 * <p>数据字典 resource controller</p>
 *
 * @author: ${author}
 * @date: 2021-05-19 10:09:00
 */
@Tag(name = "数据字典 resource controller")
@RestController
@RequestMapping(path = "/api/dictionary")
public class DictionaryResource {

    private DictionaryRepository repository;

    private DictionaryService service;

    private CacheManager cacheManager;

    public DictionaryResource(DictionaryRepository repository, DictionaryService service, CacheManager cacheManager) {
        this.repository = repository;
        this.service = service;
        this.cacheManager = cacheManager;
    }

    /**
     * 数据字典列表
     * @param pageable
     * @param search
     * @return
     */
    @Operation(summary = "数据字典列表")
    @RequestMapping(value = "/list", method = { RequestMethod.GET, RequestMethod.POST })
    public ResponseEntity<Page> list(@PageableDefault Pageable pageable, @SearchList List<SearchBean> search) {
        Page<Map> p = service.findAll(search, pageable);
        return new ResponseEntity(p, HttpStatus.OK);
    }

    /**
     * 数据字典查询
     * @param catalogCode
     * @return
     */
    @Operation(summary = "数据字典查询")
    @GetMapping("/{catalogCode}")
    public ResponseEntity<Map> get(@PathVariable String catalogCode) {
        List<Dictionary> dictionaries = repository.findAllByCatalogCode(catalogCode);
        Map m = new HashMap();
        m.put("catalogCode", catalogCode);
        if (dictionaries != null && dictionaries.size() > 0) {
            m.put("catalogName", dictionaries.get(0).getCatalogName());
            m.put("dataSource", dictionaries);
        }
        return new ResponseEntity(m, HttpStatus.OK);
    }

    /**
     * 数据字典保存
     * @param distionarySto
     * @return
     */
    @Operation(summary = "数据字典保存")
    @PutMapping("/{catalogCode}")
    public ResponseEntity save(@RequestBody DistionarySto distionarySto) {
        String catalogCode = null;
        if (!CollectionUtils.isEmpty(distionarySto.getData())) {
            repository.saveAll(distionarySto.getData());
            catalogCode = distionarySto.getData().get(0).getCatalogCode();
        }
        if (!CollectionUtils.isEmpty(distionarySto.getDeleted())) {
            repository.deleteAll(distionarySto.getDeleted());
            if (StringUtils.isEmpty(catalogCode)) catalogCode = distionarySto.getDeleted().get(0).getCatalogCode();
        }
        Objects.requireNonNull(cacheManager.getCache(DictionaryRepository.DICTIONARYS_BY_CATALOGCODE_CACHE)).evict(catalogCode);
        Objects.requireNonNull(cacheManager.getCache(DictionaryRepository.DICTIONARYS_BY_CATALOGCODE_ALL_CACHE)).evict(catalogCode);
        return new ResponseEntity(HttpStatus.OK);
    }

    /**
     * 数据字典删除
     * @param catalogCode
     * @return
     */
    @Operation(summary = "数据字典删除")
    @DeleteMapping("/{catalogCode}")
    public ResponseEntity delete(@PathVariable String catalogCode) {
        List<Dictionary> dictionaries = repository.findAllByCatalogCode(catalogCode);
        repository.deleteAll(dictionaries);
        return new ResponseEntity(HttpStatus.OK);
    }

    /**
     * 数据字典列表
     * @param code
     * @param all
     * @param prefix
     * @return
     */
    @PermitAll
    @Operation(summary = "数据字典列表")
    @GetMapping("/get/{code}")
    public ResponseEntity<List> getList(
        @PathVariable String code,
        @RequestParam(defaultValue = "false") boolean all,
        @RequestParam(required = false) String prefix
    ) {
        List<Dictionary> l;
        if (all) {
            l = repository.findAllByCatalogCode(code);
        } else {
            l = repository.findAllByCatalogCodeAndStateTrue(code);
        }
        if (!StringUtils.isEmpty(prefix)) {
            l = l.stream().filter(dictionary -> dictionary.getCode().startsWith(prefix)).collect(Collectors.toList());
        }
        return new ResponseEntity(
            l.stream().map(dictionary -> new DictionaryDto(dictionary.getCode(), dictionary.getName())).collect(Collectors.toList()),
            HttpStatus.OK
        );
    }
}
