package com.infosys.cloud.zb.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.infosys.app.bean.SearchBean;
import com.infosys.app.jdbc.JdbcTemplateP;
import com.infosys.cloud.common.service.FileService;
import com.infosys.cloud.zb.domain.*;
import com.infosys.cloud.zb.repository.*;
import com.infosys.cloud.zb.web.rest.dto.ZzabDTO;
import java.util.*;
import java.util.stream.Collectors;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.CollectionUtils;

/**
 * <p>zzab Service</p>
 *
 * @author: ${author}
 * @date: 2026-05-11 15:59:19
 */
@Service
@Transactional
public class ZzabService {

    private JdbcTemplateP jdbcTemplateP;

    private ZzabRepository repository;
    private ZzabSpecRepository zzabSpecRepository;
    private ZzabZzahRepository zzabZzahRepository;
    private FileService fileService;

    @Autowired
    private ObjectMapper objectMapper;

    public ZzabService(
        JdbcTemplateP jdbcTemplateP,
        ZzabRepository repository,
        ZzabSpecRepository zzabSpecRepository,
        ZzabZzahRepository zzabZzahRepository,
        FileService fileService
    ) {
        this.jdbcTemplateP = jdbcTemplateP;
        this.repository = repository;
        this.zzabSpecRepository = zzabSpecRepository;
        this.zzabZzahRepository = zzabZzahRepository;
        this.fileService = fileService;
    }

    /**
     * 课程预约列表
     * @param search 搜索条件
     * @param pageable 页信息
     * @return 课程预约清单
     */
    @Transactional(readOnly = true)
    public Page findAll(List<SearchBean> search, Pageable pageable) {
        String sql = "select * from zzab order by zzab15 asc,zzab01 desc";
        return jdbcTemplateP.searchForPage(sql, pageable, search);
    }

    /**
     * 热销课程列表
     * @return 课程预约清单
     */
    @Transactional(readOnly = true)
    public List getHotCourse() {
        List zzab02List = jdbcTemplateP.queryForList(
            "select zzab02 code,(select name from dictionary where catalog_code='kcyylx' and code=zzab02) name " +
            "from zzab" +
            " where zzab12=true and zzab14='1' group by zzab02 order by zzab02 asc"
        );

        if (zzab02List == null || zzab02List.size() == 0) {
            return new ArrayList<>();
        }
        for (int i = 0; i < zzab02List.size(); i++) {
            Map map = (Map) zzab02List.get(i);
            List zzabList = jdbcTemplateP.queryForList(
                "select zzab01,zzab02,zzab03,zzab04,zzab05,zzab08,zzab09,zzab11 " +
                "from zzab " +
                "where zzab12=true and zzab02=? and zzab14='1' order by zzab15 asc,zzab01 desc limit 5",
                map.get("code") + ""
            );
            map.put("list", zzabList);
        }
        return zzab02List;
    }

    /**
     * 课程列表
     * @return 课程列表
     */
    @Transactional(readOnly = true)
    public List getList(String zzab02, String zzab03, String zzab04) {
        String sql = "select * from zzab where zzab12=true and zzab02=? and zzab03=? and zzab04 like ? order by zzab15 asc,zzab01 desc";
        return jdbcTemplateP.queryForList(sql, zzab02, zzab03, "%" + zzab04 + "%");
    }

    @Transactional(readOnly = true)
    public ZzabDTO findById(Long id) {
        ZzabDTO dto = new ZzabDTO();
        Zzab zzab = repository.findById(id).orElseThrow();
        dto.setSpecList(zzabSpecRepository.findAllByZzabSpec02OrderByZzabSpec01Asc(id));
        dto.setZzahMapList(zzabZzahRepository.getZzahList(id));
        dto.setZzab(zzab);
        return dto;
    }

    @Transactional
    public Zzab save(ZzabDTO dto) {
        Zzab zzab = dto.getZzab();
        Zzab newEntity = repository.save(zzab);
        if (!CollectionUtils.isEmpty(dto.getSpecList())) {
            for (ZzabSpec spec : dto.getSpecList()) {
                spec.setZzabSpec02(zzab.getZzab01());
            }
            zzabSpecRepository.saveAll(dto.getSpecList());
        }
        if (!CollectionUtils.isEmpty(dto.getDeleted())) {
            zzabSpecRepository.deleteAll(dto.getDeleted());
        }
        zzabZzahRepository.deleteAllByZzab01(zzab.getZzab01());
        if (!CollectionUtils.isEmpty(dto.getZzahList())) {
            zzabZzahRepository.saveAll(
                dto
                    .getZzahList()
                    .stream()
                    .map(zzabZzah -> {
                        ZzabZzah zzabZzah1 = zzabZzahRepository.findByZzab01AndZzah01(zzabZzah.getZzab01(), zzabZzah.getZzah01());
                        if (zzabZzah1 == null) {
                            zzabZzah1 = new ZzabZzah();
                            zzabZzah1.setZzab01(newEntity.getZzab01());
                            zzabZzah1.setZzah01(zzabZzah.getZzah01());
                            zzabZzah1.setOrderNum(zzabZzah.getOrderNum());
                        }
                        zzabZzah1.setOrderNum(zzabZzah.getOrderNum());
                        return zzabZzah1;
                    })
                    .collect(Collectors.toList())
            );
        }
        if (dto.getZzab().getFile() != null) {
            dto.getZzab().getFile().setTableId(String.valueOf(zzab.getZzab01()));
            fileService.batchSave(dto.getZzab().getFile());
        }
        if (dto.getFileVideo() != null) {
            dto.getFileVideo().setTableId(String.valueOf(zzab.getZzab01()));
            fileService.batchSave(dto.getFileVideo());
        }
        return zzab;
    }

    @Transactional
    public void deleteById(Long id) {
        zzabSpecRepository.deleteAllByZzabSpec02(id);
        zzabZzahRepository.deleteAllByZzab01(id);
        repository.deleteById(id);
    }
}
