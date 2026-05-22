package com.infosys.cloud.system.repository;

import com.infosys.cloud.system.domain.*;
import java.util.Collection;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

/**
 * <p>subsystem Repository</p>
 *
 * @author: ${author}
 * @date: 2021-05-14 09:54:06
 */
@Repository
public interface SubsystemRepository extends JpaRepository<Subsystem, Integer> {
    Page findAll(Specification spec, Pageable pageable);

    List<Subsystem> findAllByOrderBySort();

    List<Subsystem> findAllByIdInAndStateTrueOrderBySort(Collection<Integer> ids);
}
