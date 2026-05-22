package com.infosys.cloud.zb.repository;

import com.infosys.cloud.zb.domain.*;
import java.util.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

/**
 * <p>usereservation Repository</p>
 *
 * @author: ${author}
 * @date: 2023-11-04 09:02:28
 */
@Repository
public interface UsereservationRepository extends JpaRepository<Usereservation, Long> {
    Page findAll(Specification spec, Pageable pageable);

    Usereservation findByReservationruleidAndState(Long reservationruleid, Integer state);
}
