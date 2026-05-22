package com.infosys.cloud.zb.repository;

import com.infosys.cloud.zb.domain.*;
import java.util.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

/**
 * <p>marker Repository</p>
 *
 * @author: ${author}
 * @date: 2023-04-24 17:03:02
 */
@Repository
public interface MarkerRepository extends JpaRepository<Marker, Long> {
    Page findAll(Specification spec, Pageable pageable);

    @Query(
        value = "select * from marker where channel_id=? and status=? order by if(ifnull(order_num,'')='',999999,order_num+0),id",
        nativeQuery = true
    )
    List<Marker> findAllByChannelIdAndStatusOrderByOrderNumAscIdAsc(String channelId, String status);

    @Query(value = "select * from marker where status=? order by if(ifnull(order_num,'')='',999999,order_num+0),id", nativeQuery = true)
    List<Marker> findAllByStatusOrderByOrderNumAscIdAsc(String status);
}
