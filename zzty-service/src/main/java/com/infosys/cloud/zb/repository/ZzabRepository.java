package com.infosys.cloud.zb.repository;

import com.infosys.cloud.zb.domain.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.*;

/**
 * <p>zzab Repository</p>
 *
 * @author: ${author}
 * @date: 2026-05-11 15:59:19
 */
@Repository
public interface ZzabRepository extends JpaRepository<Zzab,Long> {
    Page findAll(Specification spec, Pageable pageable);
}
