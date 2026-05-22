package com.infosys.cloud.zb.repository;

import com.infosys.cloud.zb.domain.*;
import java.util.*;
import java.util.Date;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

/**
 * <p>reseverionrule Repository</p>
 *
 * @author: ${author}
 * @date: 2023-11-04 09:02:28
 */
@Repository
public interface ReseverionruleRepository extends JpaRepository<Reseverionrule, Long> {
    Page findAll(Specification spec, Pageable pageable);

    List<Reseverionrule> findAllByReservationidOrderByIdAsc(Long reservationid);

    @Modifying
    @Transactional
    @Query(value = "delete from reseverionrule where reservationid=?", nativeQuery = true)
    void deleteAllByReservationid(Long reservationid);
}
