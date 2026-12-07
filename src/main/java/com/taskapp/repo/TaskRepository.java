package com.taskapp.repo;

import com.taskapp.model.Task;
import com.taskapp.model.TaskStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface TaskRepository extends JpaRepository<Task, Long> {
    List<Task> findAllByProjectIdOrderByIdAsc(Long projectId);
    Optional<Task> findByIdAndProject_Owner_Id(Long id, Long ownerId);
    long countByProject_Owner_IdAndStatus(Long ownerId, TaskStatus status);
}
