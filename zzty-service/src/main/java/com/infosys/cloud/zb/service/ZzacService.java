package com.infosys.cloud.zb.service;

import com.infosys.app.bean.SearchBean;
import com.infosys.app.jdbc.JdbcTemplateP;
import com.infosys.cloud.common.service.FileService;
import com.infosys.cloud.zb.domain.Zzac;
import com.infosys.cloud.zb.domain.Zzac;
import com.infosys.cloud.zb.domain.ZzacZzah;
import com.infosys.cloud.zb.repository.ZzacRepository;
import com.infosys.cloud.zb.repository.ZzacZzahRepository;
import com.infosys.cloud.zb.web.rest.dto.ZzacDTO;
import com.infosys.cloud.zb.web.rest.dto.ZzacDTO;
import java.util.List;
import java.util.stream.Collectors;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.CollectionUtils;

/**
 * <p>zzac Service</p>
 *
 * @author: ${author}
 * @date: 2026-05-11 16:55:44
 */
@Service
@Transactional
public class ZzacService {

    private JdbcTemplateP jdbcTemplateP;

    private ZzacRepository repository;

    private ZzacZzahRepository zzacZzahRepository;
    private FileService fileService;

    public ZzacService(
        JdbcTemplateP jdbcTemplateP,
        FileService fileService,
        ZzacRepository repository,
        ZzacZzahRepository zzacZzahRepository
    ) {
        this.jdbcTemplateP = jdbcTemplateP;
        this.fileService = fileService;
        this.repository = repository;
        this.zzacZzahRepository = zzacZzahRepository;
    }

    /**
     * 农场研学列表
     * @param search 搜索条件
     * @param pageable 页信息
     * @return 农场研学清单
     */
    @Transactional(readOnly = true)
    public Page findAll(List<SearchBean> search, Pageable pageable) {
        String sql = "select * from zzac order by zzac15 asc,zzac01 desc";
        return jdbcTemplateP.searchForPage(sql, pageable, search);
    }

    @Transactional(readOnly = true)
    public ZzacDTO findById(Long id) {
        ZzacDTO dto = new ZzacDTO();
        Zzac zzac = repository.findById(id).orElseThrow();
        dto.setZzahMapList(zzacZzahRepository.getZzahList(id));
        dto.setZzac(zzac);
        return dto;
    }

    @Transactional
    public Zzac save(ZzacDTO dto) {
        Zzac zzac = dto.getZzac();
        Zzac newEntity = repository.save(zzac);
        zzacZzahRepository.deleteAllByZzac01(zzac.getZzac01());
        if (!CollectionUtils.isEmpty(dto.getZzahList())) {
            zzacZzahRepository.saveAll(
                dto
                    .getZzahList()
                    .stream()
                    .map(zzacZzah -> {
                        ZzacZzah zzacZzah1 = zzacZzahRepository.findByZzac01AndZzah01(zzacZzah.getZzac01(), zzacZzah.getZzah01());
                        if (zzacZzah1 == null) {
                            zzacZzah1 = new ZzacZzah();
                            zzacZzah1.setZzac01(newEntity.getZzac01());
                            zzacZzah1.setZzah01(zzacZzah.getZzah01());
                            zzacZzah1.setOrderNum(zzacZzah.getOrderNum());
                        }
                        zzacZzah1.setOrderNum(zzacZzah.getOrderNum());
                        return zzacZzah1;
                    })
                    .collect(Collectors.toList())
            );
        }
        if (dto.getZzac().getFile() != null) {
            dto.getZzac().getFile().setTableId(String.valueOf(zzac.getZzac01()));
            fileService.batchSave(dto.getZzac().getFile());
        }
        if (dto.getFileVideo() != null) {
            dto.getFileVideo().setTableId(String.valueOf(zzac.getZzac01()));
            fileService.batchSave(dto.getFileVideo());
        }
        return zzac;
    }

    @Transactional
    public void deleteById(Long id) {
        zzacZzahRepository.deleteAllByZzac01(id);
        repository.deleteById(id);
    }

    @Transactional(readOnly = true)
    public List getList(Integer limit, String zzac03) {
        String sql = "select ac.* from zzac ac where ac.zzac13=true and ac.zzac03 like ? order by ac.zzac15 asc,ac.zzac01 desc";
        List list = jdbcTemplateP.queryForList(sql, "%" + zzac03 + "%");
        return list;
    }
}
