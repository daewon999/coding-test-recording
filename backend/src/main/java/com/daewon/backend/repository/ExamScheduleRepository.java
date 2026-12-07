package com.daewon.backend.repository;

import com.daewon.backend.entity.ExamSchedule;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ExamScheduleRepository extends JpaRepository<ExamSchedule, Long> {
    List<ExamSchedule> findAllByOrderByStartsAtAscIdAsc();
}
