package com.infosys.cloud.zb.repository;

import java.math.BigDecimal;
import com.infosys.cloud.zb.domain.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.*;

/**
 * <p>zzac Repository</p>
 *
 * @author: ${author}
 * @date: 2026-05-11 16:55:44
 */
@Repository
public interface ZzacRepository extends JpaRepository<Zzac,Long> {
    Page findAll(Specification spec, Pageable pageable);
}
