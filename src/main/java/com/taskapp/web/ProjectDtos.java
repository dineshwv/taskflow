package com.taskapp.web;

import com.taskapp.model.Project;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.Instant;

public final class ProjectDtos {
    private ProjectDtos() {
    }

    public record ProjectRequest(
            @NotBlank @Size(max = 150) String name,
            @Size(max = 2000) String description
    ) {
    }

    public record ProjectResponse(
            Long id,
            String name,
            String description,
            Instant createdAt,
            int taskCount
    ) {
        public static ProjectResponse from(Project project) {
            return new ProjectResponse(
                    project.getId(),
                    project.getName(),
                    project.getDescription(),
                    project.getCreatedAt(),
                    project.getTasks().size()
            );
        }
    }
}
