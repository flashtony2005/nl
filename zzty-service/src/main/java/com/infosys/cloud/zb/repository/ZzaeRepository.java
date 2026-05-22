package com.infosys.cloud.zb.repository;

import java.util.Date;
import com.infosys.cloud.zb.domain.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.*;

/**
 * <p>zzae Repository</p>
 *
 * @author: ${author}
 * @date: 2026-05-11 16:55:44
 */
@Repository
public interface ZzaeRepository extends JpaRepository<Zzae,Long> {
    Page findAll(Specification spec, Pageable pageable);
}
