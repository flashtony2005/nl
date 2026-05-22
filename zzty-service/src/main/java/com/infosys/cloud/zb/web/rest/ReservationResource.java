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
 * <p>预定表 resource controller</p>
 *
 * @author: ${author}
 * @date: 2023-11-04 09:02:28
 */
@Tag(name = "预定表 resource controller")
@RestController
@RequestMapping(path = "/api/reservation")
public class ReservationResource {

    private FileService fileService;

    private ReservationRepository repository;

    private ReservationService service;

    @Autowired
    private ReseverionruleRepository reseverionruleRepository;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UsereservationRepository usereservationRepository;

    public ReservationResource(ReservationRepository repository, ReservationService service, FileService fileService) {
        this.repository = repository;
        this.service = service;
        this.fileService = fileService;
    }

    /**
     * 预定表列表
     * @param pageable 页信息
     * @param search 搜索条件
     * @return 预定表清单
     */
    @Operation(summary = "预定表列表")
    @RequestMapping(value = "/list", method = { RequestMethod.GET, RequestMethod.POST })
    public ResponseEntity<Page> list(@PageableDefault Pageable pageable, @SearchList List<SearchBean> search) {
        Page<Reservation> p = service.findAll(search, pageable);
        return new ResponseEntity(p, HttpStatus.OK);
    }

    /**
     * 预定表查询
     * @param id 预定表id值
     * @return 预定表信息
     */
    @Operation(summary = "预定表查询")
    @GetMapping("/{id}")
    public ResponseEntity<Reservation> get(@PathVariable Long id) throws JsonProcessingException {
        Optional<Reservation> op = repository.findById(id);
        Map map = objectMapper.readValue(objectMapper.writeValueAsString(op), new TypeReference<>() {});
        List<Reseverionrule> reseverionruleList = reseverionruleRepository.findAllByReservationidOrderByIdAsc(id);
        map.put("reseverionruleList", reseverionruleList);
        return new ResponseEntity(map, HttpStatus.OK);
    }

    /**
     * 预定表保存
     * @param entity 预定表数据
     * @return 保存结果
     */
    @Operation(summary = "预定表保存")
    @PutMapping
    public ResponseEntity<Reservation> save(@RequestBody ReservationSto entity) {
        if (!CollectionUtils.isEmpty(entity.getData())) {
            for (int i = 0; i < entity.getData().size(); i++) {
                Reseverionrule reseverionrule = entity.getData().get(i);
                Usereservation usereservation = usereservationRepository.findByReservationruleidAndState(reseverionrule.getId(), 0);
                Integer usecount = 0;
                if (usereservation != null) {
                    usecount = usereservation.getUsecount() == null ? 1 : usereservation.getUsecount();
                }
                if (reseverionrule.getViscount() < usecount) {
                    return new ResponseEntity("第" + (i + 1) + "条预约明细的人数不能超过已预约人数", HttpStatus.BAD_REQUEST);
                }
            }
        }
        boolean isNew = (entity.getReservation().getId() == null);
        if (isNew) {
            entity.getReservation().setCreated(new Date());
        } else {
            entity.getReservation().setModified(new Date());
        }
        Reservation newEntity = repository.save(entity.getReservation());
        if (!CollectionUtils.isEmpty(entity.getData())) {
            List<Reseverionrule> reseverionruleList = reseverionruleRepository.saveAll(
                entity
                    .getData()
                    .stream()
                    .map(reseverionrule -> {
                        reseverionrule.setReservationid(newEntity.getId());
                        return reseverionrule;
                    })
                    .collect(Collectors.toList())
            );
            reseverionruleList.forEach(reseverionrule -> {
                Usereservation usereservation = usereservationRepository.findByReservationruleidAndState(reseverionrule.getId(), 0);
                Integer usecount = 0;
                if (usereservation != null) {
                    usecount = usereservation.getUsecount() == null ? 1 : usereservation.getUsecount();
                }
                reseverionrule.setRemcount(reseverionrule.getViscount() - usecount);
                reseverionruleRepository.save(reseverionrule);
            });
        }
        if (!CollectionUtils.isEmpty(entity.getDeleted())) {
            reseverionruleRepository.deleteAll(entity.getDeleted());
        }
        /*if(entity.getFile()!=null){
            entity.getFile().setTableId(String.valueOf(newEntity.getId()));
            fileService.batchSave(entity.getFile());
        }*/
        return new ResponseEntity(newEntity, HttpStatus.OK);
    }

    /**
     * 预定表删除
     * @param id 预定表id值
     * @return 删除结果
     */
    @Operation(summary = "预定表删除")
    @DeleteMapping("/{id}")
    public ResponseEntity delete(@PathVariable Long id) {
        reseverionruleRepository.deleteAllByReservationid(id);
        repository.deleteById(id);
        return new ResponseEntity(HttpStatus.OK);
    }
    /**
     * 预定表数据字典
     * @return 预定表数据字典清单
     */
    /*
    @Operation(summary = "预定表数据字典清单")
    @GetMapping(value = "/dictionary")
    public ResponseEntity dictionary() {
        return new ResponseEntity(repository.findAll()
            .stream()
            .map(entity -> new DictionaryDto(entity.getId(), entity.getReservation02()))
            .collect(Collectors.toList()), HttpStatus.OK);
    }
    */
}
