package com.infosys.cloud.zb.service;

import com.infosys.app.bean.SearchBean;
import com.infosys.app.jdbc.JdbcTemplateP;
import com.infosys.cloud.common.service.FileService;
import com.infosys.cloud.zb.domain.*;
import com.infosys.cloud.zb.repository.*;
import com.infosys.cloud.zb.web.rest.dto.ZzadDTO;
import java.math.BigDecimal;
import java.util.*;
import java.util.stream.Collectors;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.CollectionUtils;

/**
 * <p>zzad Service</p>
 *
 * @author: ${author}
 * @date: 2026-05-11 16:55:44
 */
@Service
@Transactional
public class ZzadService {

    private JdbcTemplateP jdbcTemplateP;

    private ZzadRepository repository;

    private ZzadZzahRepository zzadZzahRepository;
    private FileService fileService;

    public ZzadService(
        JdbcTemplateP jdbcTemplateP,
        FileService fileService,
        ZzadRepository repository,
        ZzadZzahRepository zzadZzahRepository
    ) {
        this.jdbcTemplateP = jdbcTemplateP;
        this.fileService = fileService;
        this.repository = repository;
        this.zzadZzahRepository = zzadZzahRepository;
    }

    /**
     * 团建活动列表
     * @param search 搜索条件
     * @param pageable 页信息
     * @return 团建活动清单
     */
    @Transactional(readOnly = true)
    public Page findAll(List<SearchBean> search, Pageable pageable) {
        String sql = "select * from zzad order by zzad16 asc,zzad01 desc";
        return jdbcTemplateP.searchForPage(sql, pageable, search);
    }

    @Transactional(readOnly = true)
    public ZzadDTO findById(Long id) {
        ZzadDTO dto = new ZzadDTO();
        Zzad zzad = repository.findById(id).orElseThrow();
        dto.setZzahMapList(zzadZzahRepository.getZzahList(id));
        dto.setZzad(zzad);
        return dto;
    }

    @Transactional
    public Zzad save(ZzadDTO dto) {
        Zzad zzad = dto.getZzad();
        Zzad newEntity = repository.save(zzad);
        zzadZzahRepository.deleteAllByZzad01(zzad.getZzad01());
        if (!CollectionUtils.isEmpty(dto.getZzahList())) {
            zzadZzahRepository.saveAll(
                dto
                    .getZzahList()
                    .stream()
                    .map(zzadZzah -> {
                        ZzadZzah zzadZzah1 = zzadZzahRepository.findByZzad01AndZzah01(zzadZzah.getZzad01(), zzadZzah.getZzah01());
                        if (zzadZzah1 == null) {
                            zzadZzah1 = new ZzadZzah();
                            zzadZzah1.setZzad01(newEntity.getZzad01());
                            zzadZzah1.setZzah01(zzadZzah.getZzah01());
                            zzadZzah1.setOrderNum(zzadZzah.getOrderNum());
                        }
                        zzadZzah1.setOrderNum(zzadZzah.getOrderNum());
                        return zzadZzah1;
                    })
                    .collect(Collectors.toList())
            );
        }
        if (dto.getZzad().getFile() != null) {
            dto.getZzad().getFile().setTableId(String.valueOf(zzad.getZzad01()));
            fileService.batchSave(dto.getZzad().getFile());
        }
        if (dto.getFileVideo() != null) {
            dto.getFileVideo().setTableId(String.valueOf(zzad.getZzad01()));
            fileService.batchSave(dto.getFileVideo());
        }
        return zzad;
    }

    @Transactional
    public void deleteById(Long id) {
        zzadZzahRepository.deleteAllByZzad01(id);
        repository.deleteById(id);
    }

    @Transactional(readOnly = true)
    public List getList(Integer limit, String zzad03) {
        String sql = "select ad.* from zzad ad where ad.zzad14=true and ad.zzad03 like ? order by ad.zzad16 asc,ad.zzad01 desc";
        List list = jdbcTemplateP.queryForList(sql, "%" + zzad03 + "%");
        return list;
    }
}
