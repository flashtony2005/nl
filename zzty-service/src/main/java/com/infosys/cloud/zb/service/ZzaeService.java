package com.infosys.cloud.zb.service;

import com.infosys.app.bean.SearchBean;
import com.infosys.app.jdbc.JdbcTemplateP;
import com.infosys.cloud.common.service.FileService;
import com.infosys.cloud.zb.domain.*;
import com.infosys.cloud.zb.repository.*;
import com.infosys.cloud.zb.web.rest.dto.ZzaeDTO;
import java.util.*;
import java.util.Date;
import java.util.stream.Collectors;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.CollectionUtils;

/**
 * <p>zzae Service</p>
 *
 * @author: ${author}
 * @date: 2026-05-11 16:55:44
 */
@Service
@Transactional
public class ZzaeService {

    private JdbcTemplateP jdbcTemplateP;

    private ZzaeRepository repository;

    private ZzaeZzahRepository zzaeZzahRepository;
    private FileService fileService;

    public ZzaeService(
        JdbcTemplateP jdbcTemplateP,
        FileService fileService,
        ZzaeRepository repository,
        ZzaeZzahRepository zzaeZzahRepository
    ) {
        this.jdbcTemplateP = jdbcTemplateP;
        this.repository = repository;
        this.fileService = fileService;
        this.zzaeZzahRepository = zzaeZzahRepository;
    }

    /**
     * 找搭子列表
     * @param search 搜索条件
     * @param pageable 页信息
     * @return 找搭子清单
     */
    @Transactional(readOnly = true)
    public Page findAll(List<SearchBean> search, Pageable pageable) {
        String sql = "select * from zzae order by zzae16 asc ,zzae01 desc";
        return jdbcTemplateP.searchForPage(sql, pageable, search);
    }

    @Transactional(readOnly = true)
    public ZzaeDTO findById(Long id) {
        ZzaeDTO dto = new ZzaeDTO();
        Zzae zzae = repository.findById(id).orElseThrow();
        dto.setZzahMapList(zzaeZzahRepository.getZzahList(id));
        dto.setZzae(zzae);
        return dto;
    }

    @Transactional
    public Zzae save(ZzaeDTO dto) {
        Zzae zzae = dto.getZzae();
        Zzae newEntity = repository.save(zzae);
        zzaeZzahRepository.deleteAllByZzae01(zzae.getZzae01());
        if (!CollectionUtils.isEmpty(dto.getZzahList())) {
            zzaeZzahRepository.saveAll(
                dto
                    .getZzahList()
                    .stream()
                    .map(zzaeZzah -> {
                        ZzaeZzah zzaeZzah1 = zzaeZzahRepository.findByZzae01AndZzah01(zzaeZzah.getZzae01(), zzaeZzah.getZzah01());
                        if (zzaeZzah1 == null) {
                            zzaeZzah1 = new ZzaeZzah();
                            zzaeZzah1.setZzae01(newEntity.getZzae01());
                            zzaeZzah1.setZzah01(zzaeZzah.getZzah01());
                            zzaeZzah1.setOrderNum(zzaeZzah.getOrderNum());
                        }
                        zzaeZzah1.setOrderNum(zzaeZzah.getOrderNum());
                        return zzaeZzah1;
                    })
                    .collect(Collectors.toList())
            );
        }
        if (dto.getZzae().getFile() != null) {
            dto.getZzae().getFile().setTableId(String.valueOf(zzae.getZzae01()));
            fileService.batchSave(dto.getZzae().getFile());
        }
        if (dto.getFileVideo() != null) {
            dto.getFileVideo().setTableId(String.valueOf(zzae.getZzae01()));
            fileService.batchSave(dto.getFileVideo());
        }
        return zzae;
    }

    @Transactional
    public void deleteById(Long id) {
        zzaeZzahRepository.deleteAllByZzae01(id);
        repository.deleteById(id);
    }

    @Transactional(readOnly = true)
    public List getAllList(String code, String zzae03) {
        String sql =
            "select ae.* from zzae ae where ae.zzae13=true and ae.zzae02=? and ae.zzae03 like ? order by ae.zzae16 asc,ae.zzae01 desc";
        List list = jdbcTemplateP.queryForList(sql, code, "%" + zzae03 + "%");
        return list;
    }
}
