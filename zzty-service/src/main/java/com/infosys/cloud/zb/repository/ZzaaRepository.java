package com.infosys.cloud.zb.repository;

import com.infosys.cloud.zb.domain.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.*;

/**
 * <p>zzaa Repository</p>
 *
 * @author: ${author}
 * @date: 2026-05-09 11:19:57
 */
@Repository
public interface ZzaaRepository extends JpaRepository<Zzaa,Long> {
    Page findAll(Specification spec, Pageable pageable);
}
