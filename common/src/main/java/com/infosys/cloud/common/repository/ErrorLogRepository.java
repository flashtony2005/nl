package com.infosys.cloud.common.repository;

import com.infosys.cloud.common.domain.ErrorLog;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

/**
 * <p>error_log Repository</p>
 *
 * @author: ${author}
 * @date: 2022-03-10 15:07:56
 */
@Repository
public interface ErrorLogRepository extends JpaRepository<ErrorLog, Long> {
    Page findAll(Specification spec, Pageable pageable);
}
