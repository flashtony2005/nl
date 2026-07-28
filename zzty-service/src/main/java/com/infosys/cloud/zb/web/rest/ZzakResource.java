package com.infosys.cloud.zb.web.rest;

import com.infosys.app.annotation.SearchList;
import com.infosys.app.bean.SearchBean;
import com.infosys.cloud.common.service.FileService;
import com.infosys.cloud.zb.domain.Zzak;
import com.infosys.cloud.zb.repository.ZzakRepository;
import com.infosys.cloud.zb.service.ZzakService;
import com.infosys.cloud.zb.web.rest.dto.ZzakDTO;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * <p>视频号教学 resource controller</p>
 *
 * @author: ${author}
 * @date: 2026-05-11 16:55:45
 */
@Tag(name = "视频号教学 resource controller")
@RestController
@RequestMapping(path = "/api/zzak")
public class ZzakResource {

    private FileService fileService;

    private ZzakRepository repository;

    private ZzakService service;

    public ZzakResource(ZzakRepository repository, ZzakService service, FileService fileService) {
        this.repository = repository;
        this.service = service;
        this.fileService = fileService;
    }

    /**
     * 视频号教学列表
     * @param pageable 页信息
     * @param search 搜索条件
     * @return 视频号教学清单
     */
    @Operation(summary = "视频号教学列表")
    @RequestMapping(value = "/list", method = { RequestMethod.GET, RequestMethod.POST })
    public ResponseEntity<Page> list(@PageableDefault Pageable pageable, @SearchList List<SearchBean> search) {
        Page<Zzak> p = service.findAll(search, pageable);
        return new ResponseEntity(p, HttpStatus.OK);
    }

    /**
     * 视频号教学查询
     * @param id 视频号教学id值
     * @return 视频号教学信息
     */
    @Operation(summary = "视频号教学查询")
    @GetMapping("/{id}")
    public ResponseEntity<ZzakDTO> get(@PathVariable Long id) {
        Optional<Zzak> op = repository.findById(id);
        ZzakDTO dto = new ZzakDTO();
        dto.setZzak(op.orElseThrow());
        return new ResponseEntity(dto, HttpStatus.OK);
    }

    /**
     * 视频号教学保存
     * @param dto 视频号教学数据
     * @return 保存结果
     */
    @Operation(summary = "视频号教学保存")
    @PutMapping
    public ResponseEntity<Zzak> save(@RequestBody ZzakDTO dto) {
        Zzak newEntity = repository.save(dto.getZzak());
        if (dto.getZzak().getFile() != null) {
            dto.getZzak().getFile().setTableId(String.valueOf(newEntity.getZzak01()));
            fileService.batchSave(dto.getZzak().getFile());
        }
        if (dto.getFileVideo() != null) {
            dto.getFileVideo().setTableId(String.valueOf(newEntity.getZzak01()));
            fileService.batchSave(dto.getFileVideo());
        }
        return new ResponseEntity(newEntity, HttpStatus.OK);
    }

    /**
     * 视频号教学删除
     * @param id 视频号教学id值
     * @return 删除结果
     */
    @Operation(summary = "视频号教学删除")
    @DeleteMapping("/{id}")
    public ResponseEntity delete(@PathVariable Long id) {
        repository.deleteById(id);
        return new ResponseEntity(HttpStatus.OK);
    }
    /**
     * 视频号教学数据字典
     * @return 视频号教学数据字典清单
     */
    /*
    @Operation(summary = "视频号教学数据字典清单")
    @GetMapping(value = "/dictionary")
    public ResponseEntity dictionary() {
        return new ResponseEntity(repository.findAll()
            .stream()
            .map(entity -> new DictionaryDto(entity.getZzak01(), entity.getZzak02()))
            .collect(Collectors.toList()), HttpStatus.OK);
    }
    */
}
