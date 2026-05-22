package com.infosys.cloud.system.web.dto;

import com.infosys.cloud.common.bean.User;
import java.util.stream.Collectors;

public class UserDto extends User {

    public UserDto(com.infosys.cloud.system.domain.User user) {
        setId(user.getId());
        setSub(user.getLogin());
        setUsername(user.getLastName());
        setEnterpriseId(user.getEnterprise());
        setDepartmentId(user.getDepartment());
        setAuthorities(user.getAuthorities().stream().map(authority -> authority.getName()).collect(Collectors.toSet()));
    }

    public UserDto() {}
}
