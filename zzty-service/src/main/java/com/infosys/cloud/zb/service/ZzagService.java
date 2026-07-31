package com.infosys.cloud.zb.service;

import com.infosys.app.bean.SearchBean;
import com.infosys.app.jdbc.JdbcTemplateP;
import com.infosys.cloud.common.service.FileService;
import com.infosys.cloud.zb.domain.*;
import com.infosys.cloud.zb.repository.*;
import com.infosys.cloud.zb.web.rest.dto.ZzagDTO;
import java.util.*;
import java.util.Date;
import java.util.stream.Collectors;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.CollectionUtils;

/**
 * <p>zzag Service</p>
 *
 * @author: ${author}
 * @date: 2026-05-11 16:55:44
 */
@Service
@Transactional
public class ZzagService {

    private JdbcTemplateP jdbcTemplateP;

    private ZzagRepository repository;

    private ZzagZzahRepository zzagZzahRepository;
    private FileService fileService;

    public ZzagService(
        JdbcTemplateP jdbcTemplateP,
        FileService fileService,
        ZzagRepository repository,
        ZzagZzahRepository zzagZzahRepository
    ) {
        this.jdbcTemplateP = jdbcTemplateP;
        this.fileService = fileService;
        this.repository = repository;
        this.zzagZzahRepository = zzagZzahRepository;
    }

    /**
     * 赛事活动列表
     * @param search 搜索条件
     * @param pageable 页信息
     * @return 赛事活动清单
     */
    @Transactional(readOnly = true)
    public Page findAll(List<SearchBean> search, Pageable pageable) {
        String sql = "select * from zzag order by zzag14 asc,zzag01 desc";
        return jdbcTemplateP.searchForPage(sql, pageable, search);
    }

    @Transactional(readOnly = true)
    public List getAllList(String zzag02) {
        if (zzag02 != null && !"".equals(zzag02)) {
            String sql = "select * from zzag where zzag12=true and zzag02 like ? order by zzag14 asc,zzag01 desc";
            return jdbcTemplateP.queryForList(sql, zzag02);
        } else {
            String sql = "select * from zzag where zzag12=true order by zzag14 asc,zzag01 desc";
            return jdbcTemplateP.queryForList(sql);
        }
    }

    @Transactional(readOnly = true)
    public ZzagDTO findById(Long id) {
        ZzagDTO dto = new ZzagDTO();
        Zzag zzag = repository.findById(id).orElseThrow();
        dto.setZzahMapList(zzagZzahRepository.getZzahList(id));
        dto.setZzag(zzag);
        return dto;
    }

    @Transactional
    public Zzag save(ZzagDTO dto) {
        Zzag zzag = dto.getZzag();
        Zzag newEntity = repository.save(zzag);
        zzagZzahRepository.deleteAllByZzag01(zzag.getZzag01());
        if (!CollectionUtils.isEmpty(dto.getZzahList())) {
            zzagZzahRepository.saveAll(
                dto
                    .getZzahList()
                    .stream()
                    .map(zzagZzah -> {
                        ZzagZzah zzagZzah1 = zzagZzahRepository.findByZzag01AndZzah01(zzagZzah.getZzag01(), zzagZzah.getZzah01());
                        if (zzagZzah1 == null) {
                            zzagZzah1 = new ZzagZzah();
                            zzagZzah1.setZzag01(newEntity.getZzag01());
                            zzagZzah1.setZzah01(zzagZzah.getZzah01());
                            zzagZzah1.setOrderNum(zzagZzah.getOrderNum());
                        }
                        zzagZzah1.setOrderNum(zzagZzah.getOrderNum());
                        return zzagZzah1;
                    })
                    .collect(Collectors.toList())
            );
        }
        if (dto.getZzag().getFile() != null) {
            dto.getZzag().getFile().setTableId(String.valueOf(zzag.getZzag01()));
            fileService.batchSave(dto.getZzag().getFile());
        }
        if (dto.getFileVideo() != null) {
            dto.getFileVideo().setTableId(String.valueOf(zzag.getZzag01()));
            fileService.batchSave(dto.getFileVideo());
        }
        return zzag;
    }

    @Transactional
    public void deleteById(Long id) {
        zzagZzahRepository.deleteAllByZzag01(id);
        repository.deleteById(id);
    }
}
