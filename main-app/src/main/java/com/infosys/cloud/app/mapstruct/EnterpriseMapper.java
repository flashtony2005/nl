package com.infosys.cloud.app.mapstruct;

import com.infosys.app.bean.EntityDtoMapper;
import org.mapstruct.Mapper;

@Mapper
public interface EnterpriseMapper
    extends EntityDtoMapper<com.infosys.cloud.system.domain.Enterprise, com.infosys.cloud.common.bean.Enterprise> {}
