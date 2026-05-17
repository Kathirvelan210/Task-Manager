package com.taskflow.dto.request;

import com.taskflow.entity.Task.Priority;
import com.taskflow.entity.Task.Status;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;
import java.time.LocalDate;

@Data
public class TaskRequest {

    @NotBlank(message = "Title is required")
    @Size(max = 200, message = "Title must be less than 200 characters")
    private String title;

    @Size(max = 2000, message = "Description must be less than 2000 characters")
    private String description;

    private Status status = Status.PENDING;

    private Priority priority = Priority.MEDIUM;

    private LocalDate dueDate;
}
