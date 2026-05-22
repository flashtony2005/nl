package com.infosys.cloud.system.repository;

import com.infosys.cloud.system.domain.*;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

/**
 * <p>enterprise Repository</p>
 *
 * @author: ${author}
 * @date: 2021-06-17 10:46:04
 */
@Repository
public interface EnterpriseRepository extends JpaRepository<Enterprise, Long> {
    Page findAll(Specification spec, Pageable pageable);

    List<Enterprise> findAllByStateTrueOrderById();
}
