package com.infosys.cloud.app.mapstruct;

import com.infosys.app.bean.EntityDtoMapper;
import org.mapstruct.Mapper;

@Mapper
public interface DepartmentMapper
    extends EntityDtoMapper<com.infosys.cloud.system.domain.Department, com.infosys.cloud.common.bean.Department> {}
