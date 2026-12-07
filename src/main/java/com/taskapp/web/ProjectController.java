package com.taskapp.web;

import com.taskapp.model.Project;
import com.taskapp.model.Task;
import com.taskapp.model.User;
import com.taskapp.repo.ProjectRepository;
import com.taskapp.repo.TaskRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

import static com.taskapp.web.ProjectDtos.ProjectRequest;
import static com.taskapp.web.ProjectDtos.ProjectResponse;
import static com.taskapp.web.TaskDtos.CreateTaskRequest;
import static com.taskapp.web.TaskDtos.TaskResponse;

@RestController
@RequestMapping("/api/projects")
@Transactional
public class ProjectController {
    private final ProjectRepository projectRepository;
    private final TaskRepository taskRepository;

    public ProjectController(ProjectRepository projectRepository, TaskRepository taskRepository) {
        this.projectRepository = projectRepository;
        this.taskRepository = taskRepository;
    }

    @GetMapping
    public List<ProjectResponse> listProjects(@AuthenticationPrincipal User user) {
        return projectRepository.findAllByOwnerIdOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(ProjectResponse::from)
                .toList();
    }

    @PostMapping
    public ProjectResponse createProject(
            @Valid @RequestBody ProjectRequest request,
            @AuthenticationPrincipal User user
    ) {
        Project project = projectRepository.save(new Project(
                request.name().trim(),
                request.description(),
                user
        ));
        return ProjectResponse.from(project);
    }

    @GetMapping("/{id}")
    public ProjectResponse getProject(@PathVariable Long id, @AuthenticationPrincipal User user) {
        return ProjectResponse.from(findOwnedProject(id, user));
    }

    @PutMapping("/{id}")
    public ProjectResponse updateProject(
            @PathVariable Long id,
            @Valid @RequestBody ProjectRequest request,
            @AuthenticationPrincipal User user
    ) {
        Project project = findOwnedProject(id, user);
        project.setName(request.name().trim());
        project.setDescription(request.description());
        return ProjectResponse.from(project);
    }

    @DeleteMapping("/{id}")
    public void deleteProject(@PathVariable Long id, @AuthenticationPrincipal User user) {
        projectRepository.delete(findOwnedProject(id, user));
    }

    @GetMapping("/{projectId}/tasks")
    public List<TaskResponse> listTasks(
            @PathVariable Long projectId,
            @AuthenticationPrincipal User user
    ) {
        findOwnedProject(projectId, user);
        return taskRepository.findAllByProjectIdOrderByIdAsc(projectId)
                .stream()
                .map(TaskResponse::from)
                .toList();
    }

    @PostMapping("/{projectId}/tasks")
    public TaskResponse createTask(
            @PathVariable Long projectId,
            @Valid @RequestBody CreateTaskRequest request,
            @AuthenticationPrincipal User user
    ) {
        Project project = findOwnedProject(projectId, user);
        Task task = taskRepository.save(new Task(
                request.title().trim(),
                request.description(),
                request.priority(),
                request.dueDate(),
                project
        ));
        return TaskResponse.from(task);
    }

    private Project findOwnedProject(Long id, User user) {
        return projectRepository.findByIdAndOwnerId(id, user.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Project not found"));
    }
}
