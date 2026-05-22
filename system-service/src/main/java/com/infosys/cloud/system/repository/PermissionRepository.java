package com.infosys.cloud.system.repository;

import com.infosys.cloud.system.domain.*;
import java.util.List;
import java.util.Set;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

/**
 * <p>permission Repository</p>
 *
 * @author: ${author}
 * @date: 2021-05-14 10:08:31
 */
@Repository
public interface PermissionRepository extends JpaRepository<Permission, Long> {
    Page findAll(Specification spec, Pageable pageable);

    List<Permission> findAllByOrderByConfigDesc();

    Set<Permission> findAllByIdIn(Set<Long> permissions);
}
