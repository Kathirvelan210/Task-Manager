package com.taskflow.repository;

import com.taskflow.entity.Task;
import com.taskflow.entity.Task.Priority;
import com.taskflow.entity.Task.Status;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;
import java.util.Optional;

@Repository
public interface TaskRepository extends JpaRepository<Task, Long> {

    Page<Task> findByUserId(Long userId, Pageable pageable);

    Optional<Task> findByIdAndUserId(Long id, Long userId);

    @Query("""
        SELECT t FROM Task t
        WHERE t.user.id = :userId
        AND (:status IS NULL OR t.status = :status)
        AND (:priority IS NULL OR t.priority = :priority)
        AND (:dueDateFrom IS NULL OR t.dueDate >= :dueDateFrom)
        AND (:dueDateTo IS NULL OR t.dueDate <= :dueDateTo)
        AND (:search IS NULL OR LOWER(t.title) LIKE LOWER(CONCAT('%', :search, '%'))
             OR LOWER(t.description) LIKE LOWER(CONCAT('%', :search, '%')))
        """)
    Page<Task> findByFilters(
        @Param("userId") Long userId,
        @Param("status") Status status,
        @Param("priority") Priority priority,
        @Param("dueDateFrom") LocalDate dueDateFrom,
        @Param("dueDateTo") LocalDate dueDateTo,
        @Param("search") String search,
        Pageable pageable
    );

    long countByUserIdAndStatus(Long userId, Status status);

    @Query("SELECT COUNT(t) FROM Task t WHERE t.user.id = :userId AND t.dueDate < CURRENT_DATE AND t.status != 'COMPLETED'")
    long countOverdueTasks(@Param("userId") Long userId);
}
