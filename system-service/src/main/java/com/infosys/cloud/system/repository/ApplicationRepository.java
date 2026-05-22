package com.infosys.cloud.system.repository;

import com.infosys.cloud.system.domain.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

/**
 * <p>application Repository</p>
 *
 * @author: ${author}
 * @date: 2022-02-09 16:19:48
 */
@Repository
public interface ApplicationRepository extends JpaRepository<Application, Integer> {
    Page findAll(Specification spec, Pageable pageable);
}
