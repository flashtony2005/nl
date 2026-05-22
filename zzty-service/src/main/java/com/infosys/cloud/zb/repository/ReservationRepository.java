package com.infosys.cloud.zb.repository;

import com.infosys.cloud.zb.domain.*;
import java.util.*;
import java.util.Date;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

/**
 * <p>reservation Repository</p>
 *
 * @author: ${author}
 * @date: 2023-11-04 09:02:28
 */
@Repository
public interface ReservationRepository extends JpaRepository<Reservation, Long> {
    Page findAll(Specification spec, Pageable pageable);

    @Query(
        value = "select a.*,b.name,b.type yylx,b.starttime kssj,b.endtime jssj,b.viscount,b.remcount from reservation a left join reseverionrule b on a.id=b.reservationid " +
        "where a.state=0 and ? between date_format(starttime,'%Y-%m-%d') and date_format(endtime,'%Y-%m-%d')",
        nativeQuery = true
    )
    List<Map> getReservationList(String time);
}
