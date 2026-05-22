package com.infosys.cloud.system.repository;

import com.infosys.cloud.system.domain.*;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

/**
 * <p>department Repository</p>
 *
 * @author: ${author}
 * @date: 2021-06-17 10:46:04
 */
@Repository
public interface DepartmentRepository extends JpaRepository<Department, Long> {
    Page findAll(Specification spec, Pageable pageable);

    List<Department> findAllByStateTrueOrderById();
    List<Department> findAllByTypeAndStateTrueOrderById(Integer type);
}
