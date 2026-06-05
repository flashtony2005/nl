package com.infosys.cloud.zb.web.rest;

import com.infosys.app.annotation.SearchList;
import com.infosys.app.bean.SearchBean;
import com.infosys.app.jdbc.Criteria;
import com.infosys.app.service.dto.DictionaryDto;
import com.infosys.cloud.common.service.FileService;
import com.infosys.cloud.zb.domain.*;
import com.infosys.cloud.zb.repository.*;
import com.infosys.cloud.zb.service.*;
import com.infosys.cloud.zb.web.rest.dto.ZzafDTO;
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
 * <p>体育用品 resource controller</p>
 *
 * @author: ${author}
 * @date: 2026-05-11 16:55:45
 */
@Tag(name = "体育用品 resource controller")
@RestController
@RequestMapping(path = "/api/zzaf")
public class ZzafResource {

    private FileService fileService;

    private ZzafRepository repository;

    private ZzafService service;

    public ZzafResource(ZzafRepository repository, ZzafService service, FileService fileService) {
        this.repository = repository;
        this.service = service;
        this.fileService = fileService;
    }

    /**
     * 体育用品列表
     * @param pageable 页信息
     * @param search 搜索条件
     * @return 体育用品清单
     */
    @Operation(summary = "体育用品列表")
    @RequestMapping(value = "/list", method = { RequestMethod.GET, RequestMethod.POST })
    public ResponseEntity<Page> list(@PageableDefault Pageable pageable, @SearchList List<SearchBean> search) {
        Page<Zzaf> p = service.findAll(search, pageable);
        return new ResponseEntity(p, HttpStatus.OK);
    }

    /**
     * 体育用品查询
     * @param id 体育用品id值
     * @return 体育用品信息
     */
    @Operation(summary = "体育用品查询")
    @GetMapping("/{id}")
    public ResponseEntity<ZzafDTO> get(@PathVariable Long id) {
        Optional<Zzaf> op = repository.findById(id);
        ZzafDTO dto = new ZzafDTO();
        dto.setZzaf(op.orElseThrow());
        return new ResponseEntity(dto, HttpStatus.OK);
    }

    /**
     * 体育用品保存
     * @param dto 体育用品数据
     * @return 保存结果
     */
    @Operation(summary = "体育用品保存")
    @PutMapping
    public ResponseEntity<Zzaf> save(@RequestBody ZzafDTO dto) {
        Zzaf newEntity = repository.save(dto.getZzaf());
        if (dto.getZzaf().getFile() != null) {
            dto.getZzaf().getFile().setTableId(String.valueOf(newEntity.getZzaf01()));
            fileService.batchSave(dto.getZzaf().getFile());
        }
        if (dto.getFileVideo() != null) {
            dto.getFileVideo().setTableId(String.valueOf(newEntity.getZzaf01()));
            fileService.batchSave(dto.getFileVideo());
        }
        return new ResponseEntity(newEntity, HttpStatus.OK);
    }

    /**
     * 体育用品删除
     * @param id 体育用品id值
     * @return 删除结果
     */
    @Operation(summary = "体育用品删除")
    @DeleteMapping("/{id}")
    public ResponseEntity delete(@PathVariable Long id) {
        repository.deleteById(id);
        return new ResponseEntity(HttpStatus.OK);
    }
    /**
     * 体育用品数据字典
     * @return 体育用品数据字典清单
     */
    /*
    @Operation(summary = "体育用品数据字典清单")
    @GetMapping(value = "/dictionary")
    public ResponseEntity dictionary() {
        return new ResponseEntity(repository.findAll()
            .stream()
            .map(entity -> new DictionaryDto(entity.getZzaf01(), entity.getZzaf02()))
            .collect(Collectors.toList()), HttpStatus.OK);
    }
    */
}
