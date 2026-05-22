package com.infosys.cloud.zb.repository;

import com.infosys.cloud.zb.domain.*;
import java.util.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

/**
 * <p>channel Repository</p>
 *
 * @author: ${author}
 * @date: 2023-04-24 17:03:02
 */
@Repository
public interface ChannelRepository extends JpaRepository<Channel, Long> {
    Page findAll(Specification spec, Pageable pageable);

    List<Channel> findAllByCanDelOrderByOrderNumAscIdAsc(Long canDel);
}
