package com.taskapp.web;

import com.taskapp.model.TaskStatus;
import com.taskapp.model.User;
import com.taskapp.repo.TaskRepository;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {
    private final TaskRepository taskRepository;

    public DashboardController(TaskRepository taskRepository) {
        this.taskRepository = taskRepository;
    }

    @GetMapping
    public DashboardResponse dashboard(@AuthenticationPrincipal User user) {
        return new DashboardResponse(
                taskRepository.countByProject_Owner_IdAndStatus(user.getId(), TaskStatus.TODO),
                taskRepository.countByProject_Owner_IdAndStatus(user.getId(), TaskStatus.IN_PROGRESS),
                taskRepository.countByProject_Owner_IdAndStatus(user.getId(), TaskStatus.DONE)
        );
    }
}
