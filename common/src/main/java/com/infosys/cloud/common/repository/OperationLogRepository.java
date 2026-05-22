package com.infosys.cloud.common.repository;

import com.infosys.cloud.common.domain.OperationLog;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

/**
 * <p>operation_log Repository</p>
 *
 * @author: ${author}
 * @date: 2021-11-01 16:53:58
 */
@Repository
public interface OperationLogRepository extends JpaRepository<OperationLog, Long> {
    Page findAll(Specification spec, Pageable pageable);
}
