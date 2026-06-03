package com.infosys.cloud.zb.web.rest;

import com.infosys.app.annotation.SearchList;
import com.infosys.app.bean.SearchBean;
import com.infosys.cloud.common.service.FileService;
import com.infosys.cloud.zb.domain.Zzac;
import com.infosys.cloud.zb.repository.ZzacRepository;
import com.infosys.cloud.zb.service.ZzacService;
import com.infosys.cloud.zb.web.rest.dto.ZzacDTO;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * <p>农场研学 resource controller</p>
 *
 * @author: ${author}
 * @date: 2026-05-11 16:55:45
 */
@Tag(name = "农场研学 resource controller")
@RestController
@RequestMapping(path = "/api/zzac")
public class ZzacResource {

    private FileService fileService;

    private ZzacRepository repository;

    private ZzacService service;

    public ZzacResource(ZzacRepository repository, ZzacService service, FileService fileService) {
        this.repository = repository;
        this.service = service;
        this.fileService = fileService;
    }

    /**
     * 农场研学列表
     * @param pageable 页信息
     * @param search 搜索条件
     * @return 农场研学清单
     */
    @Operation(summary = "农场研学列表")
    @RequestMapping(value = "/list", method = { RequestMethod.GET, RequestMethod.POST })
    public ResponseEntity<Page> list(@PageableDefault Pageable pageable, @SearchList List<SearchBean> search) {
        Page<Zzac> p = service.findAll(search, pageable);
        return new ResponseEntity(p, HttpStatus.OK);
    }

    /**
     * 农场研学查询
     * @param id 农场研学id值
     * @return 农场研学信息
     */
    @Operation(summary = "农场研学查询")
    @GetMapping("/{id}")
    public ResponseEntity<ZzacDTO> get(@PathVariable Long id) {
        return new ResponseEntity(service.findById(id), HttpStatus.OK);
    }

    /**
     * 农场研学保存
     * @param dto 农场研学数据
     * @return 保存结果
     */
    @Operation(summary = "农场研学保存")
    @PutMapping
    public ResponseEntity<Zzac> save(@RequestBody ZzacDTO dto) {
        Zzac newEntity = service.save(dto);
        return new ResponseEntity(newEntity, HttpStatus.OK);
    }

    /**
     * 农场研学删除
     * @param id 农场研学id值
     * @return 删除结果
     */
    @Operation(summary = "农场研学删除")
    @DeleteMapping("/{id}")
    public ResponseEntity delete(@PathVariable Long id) {
        service.deleteById(id);
        return new ResponseEntity(HttpStatus.OK);
    }
    /**
     * 农场研学数据字典
     * @return 农场研学数据字典清单
     */
    /*
    @Operation(summary = "农场研学数据字典清单")
    @GetMapping(value = "/dictionary")
    public ResponseEntity dictionary() {
        return new ResponseEntity(repository.findAll()
            .stream()
            .map(entity -> new DictionaryDto(entity.getZzac01(), entity.getZzac02()))
            .collect(Collectors.toList()), HttpStatus.OK);
    }
    */
}
