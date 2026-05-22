package com.infosys.cloud.file.web.rest;

import com.infosys.app.annotation.SearchList;
import com.infosys.app.bean.SearchBean;
import com.infosys.cloud.file.domain.File;
import com.infosys.cloud.file.repository.FileRepository;
import com.infosys.cloud.file.service.FileWebService;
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
 * <p>附件信息 resource controller</p>
 *
 * @author: zyj
 * @date: 2020-12-28 17:06:27
 */
@Tag(name = "附件信息 resource controller")
@RestController
@RequestMapping(path = "/api/file/web")
public class FileWebResource {

    private FileRepository repository;

    private FileWebService service;

    public FileWebResource(FileRepository repository, FileWebService service) {
        this.repository = repository;
        this.service = service;
    }

    /**
     * 附件信息列表
     * @param pageable
     * @param search
     * @return
     */
    @Operation(summary = "附件信息列表")
    @RequestMapping(value = "/list", method = { RequestMethod.GET, RequestMethod.POST })
    public ResponseEntity<Page> list(@PageableDefault Pageable pageable, @SearchList List<SearchBean> search) {
        Page<File> p = service.findAll(search, pageable);
        return new ResponseEntity(p, HttpStatus.OK);
    }

    /**
     * 附件信息查询
     * @param id
     * @return
     */
    @Operation(summary = "附件信息查询")
    @GetMapping("/{id}")
    public ResponseEntity<File> get(@PathVariable Long id) {
        Optional<File> op = repository.findById(id);
        return new ResponseEntity(op.orElseThrow(), HttpStatus.OK);
    }

    /**
     * 附件信息保存
     * @param entity
     * @return
     */
    @Operation(summary = "附件信息保存")
    @PutMapping("/{id}")
    public ResponseEntity<File> save(@RequestBody File entity) {
        File newEntity = repository.save(entity);
        return new ResponseEntity(newEntity, HttpStatus.OK);
    }

    /**
     * 附件信息删除
     * @param id
     * @return
     */
    @Operation(summary = "附件信息删除")
    @DeleteMapping("/{id}")
    public ResponseEntity delete(@PathVariable Long id) {
        repository.deleteById(id);
        return new ResponseEntity(HttpStatus.OK);
    }

    /**
     * table附件信息列表
     * @param tableName
     * @param tableId
     * @return
     */
    @Operation(summary = "table附件信息列表")
    @GetMapping("/list/{tableName}/{tableId}")
    public ResponseEntity<List> list(@PathVariable String tableName, @PathVariable String tableId) {
        List<File> l = repository.findAllByTableNameAndTableIdOrderBySortAscIdAsc(tableName, tableId);
        return new ResponseEntity(l, HttpStatus.OK);
    }

    /**
     * table,type附件信息列表
     * @param tableName
     * @param tableId
     * @param type
     * @return
     */
    @Operation(summary = "table附件信息列表")
    @GetMapping("/list/{tableName}/{tableId}/{type}")
    public ResponseEntity<List> list(@PathVariable String tableName, @PathVariable String tableId, @PathVariable String type) {
        List<File> l = repository.findAllByTableNameAndTableIdAndTypeOrderBySortAscIdAsc(tableName, tableId, type);
        return new ResponseEntity(l, HttpStatus.OK);
    }
}
