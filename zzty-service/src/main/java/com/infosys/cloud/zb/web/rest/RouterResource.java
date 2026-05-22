package com.infosys.cloud.zb.web.rest;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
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
import net.minidev.json.JSONArray;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * <p>线路 resource controller</p>
 *
 * @author: ${author}
 * @date: 2023-04-24 17:03:02
 */
@Tag(name = "线路 resource controller")
@RestController
@RequestMapping(path = "/api/router")
public class RouterResource {

    private FileService fileService;

    private RouterRepository repository;

    private RouterService service;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private MarkerService markerService;

    public RouterResource(RouterRepository repository, RouterService service, FileService fileService) {
        this.repository = repository;
        this.service = service;
        this.fileService = fileService;
    }

    /**
     * 线路列表
     * @param pageable 页信息
     * @param search 搜索条件
     * @return 线路清单
     */
    @Operation(summary = "线路列表")
    @RequestMapping(value = "/list", method = { RequestMethod.GET, RequestMethod.POST })
    public ResponseEntity<Page> list(@PageableDefault Pageable pageable, @SearchList List<SearchBean> search) {
        Page<Router> p = service.findAll(search, pageable);
        return new ResponseEntity(p, HttpStatus.OK);
    }

    /**
     * 线路查询
     * @param id 线路id值
     * @return 线路信息
     */
    @Operation(summary = "线路查询")
    @GetMapping("/{id}")
    public ResponseEntity<Router> get(@PathVariable Long id) throws JsonProcessingException {
        Optional<Router> op = repository.findById(id);
        Map map = objectMapper.readValue(objectMapper.writeValueAsString(op), new TypeReference<>() {});
        Router router = repository.findById(id).orElseThrow();
        List<String> ids = objectMapper.readValue(router.getMarkerList(), new TypeReference<>() {});
        if (ids.size() > 0) {
            List markers = markerService.getMarkerList(String.join(",", ids));
            map.put("markers", markers);
        }
        return new ResponseEntity(map, HttpStatus.OK);
    }

    /**
     * 线路保存
     * @param entity 线路数据
     * @return 保存结果
     */
    @Operation(summary = "线路保存")
    @PutMapping
    public ResponseEntity<Router> save(@RequestBody Router entity) throws JsonProcessingException {
        Router newEntity = repository.save(entity);
        if (newEntity.getPolyline() != null) {
            List<Polyline> polylineListFromJson = objectMapper.readValue(newEntity.getPolyline(), new TypeReference<List<Polyline>>() {});
            Long id = newEntity.getId();
            polylineListFromJson
                .stream()
                .map(polyline -> {
                    polyline.setRoutes_id(id);
                    return polyline;
                })
                .collect(Collectors.toList());
            String polyline = objectMapper.writeValueAsString(polylineListFromJson);
            newEntity.setPolyline(polyline);
        }
        newEntity = repository.save(newEntity);
        /*if (entity.getFile() != null) {
            entity.getFile().setTableId(String.valueOf(newEntity.getId()));
            fileService.batchSave(entity.getFile());
        }*/
        return new ResponseEntity(newEntity, HttpStatus.OK);
    }

    /**
     * 线路删除
     * @param id 线路id值
     * @return 删除结果
     */
    @Operation(summary = "线路删除")
    @DeleteMapping("/{id}")
    public ResponseEntity delete(@PathVariable Long id) {
        repository.deleteById(id);
        return new ResponseEntity(HttpStatus.OK);
    }
    /**
     * 线路数据字典
     * @return 线路数据字典清单
     */
    /*
    @Operation(summary = "线路数据字典清单")
    @GetMapping(value = "/dictionary")
    public ResponseEntity dictionary() {
        return new ResponseEntity(repository.findAll()
            .stream()
            .map(entity -> new DictionaryDto(entity.getId(), entity.getRouter02()))
            .collect(Collectors.toList()), HttpStatus.OK);
    }
    */
}
