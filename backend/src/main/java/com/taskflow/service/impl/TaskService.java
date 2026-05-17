package com.taskflow.service.impl;

import com.taskflow.dto.request.TaskRequest;
import com.taskflow.entity.Task;
import com.taskflow.entity.Task.Priority;
import com.taskflow.entity.Task.Status;
import com.taskflow.entity.User;
import com.taskflow.exception.ResourceNotFoundException;
import com.taskflow.repository.TaskRepository;
import com.taskflow.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;
import java.util.*;

@Service
@RequiredArgsConstructor
public class TaskService {

    private final TaskRepository taskRepository;
    private final UserRepository userRepository;
    private final SimpMessagingTemplate messagingTemplate;

    @Transactional(readOnly = true)
    public Map<String, Object> getTasks(
        String email,
        String status,
        String priority,
        String dueDateFrom,
        String dueDateTo,
        String search,
        String sortBy,
        String sortDir,
        int page,
        int size
    ) {
        User user = getUserByEmail(email);
        Sort sort = Sort.by(
            "desc".equalsIgnoreCase(sortDir) ? Sort.Direction.DESC : Sort.Direction.ASC,
            getSortField(sortBy)
        );
        Pageable pageable = PageRequest.of(page, Math.min(size, 50), sort);

        Status statusEnum = status != null ? Status.valueOf(status.toUpperCase()) : null;
        Priority priorityEnum = priority != null ? Priority.valueOf(priority.toUpperCase()) : null;
        LocalDate fromDate = dueDateFrom != null ? LocalDate.parse(dueDateFrom) : null;
        LocalDate toDate = dueDateTo != null ? LocalDate.parse(dueDateTo) : null;

        Page<Task> taskPage = taskRepository.findByFilters(
            user.getId(), statusEnum, priorityEnum, fromDate, toDate, search, pageable
        );

        return buildPageResponse(taskPage);
    }

    @Transactional
    public Map<String, Object> createTask(String email, TaskRequest request) {
        User user = getUserByEmail(email);
        Task task = Task.builder()
            .title(request.getTitle())
            .description(request.getDescription())
            .status(request.getStatus() != null ? request.getStatus() : Status.PENDING)
            .priority(request.getPriority() != null ? request.getPriority() : Priority.MEDIUM)
            .dueDate(request.getDueDate())
            .user(user)
            .build();

        Task saved = taskRepository.save(task);
        notifyTaskUpdate(email, "TASK_CREATED", saved);
        return toMap(saved);
    }

    @Transactional
    public Map<String, Object> updateTask(String email, Long taskId, TaskRequest request) {
        Task task = getTaskForUser(email, taskId);
        task.setTitle(request.getTitle());
        task.setDescription(request.getDescription());
        if (request.getStatus() != null) task.setStatus(request.getStatus());
        if (request.getPriority() != null) task.setPriority(request.getPriority());
        task.setDueDate(request.getDueDate());

        Task saved = taskRepository.save(task);
        notifyTaskUpdate(email, "TASK_UPDATED", saved);
        return toMap(saved);
    }

    @Transactional
    public void deleteTask(String email, Long taskId) {
        Task task = getTaskForUser(email, taskId);
        taskRepository.delete(task);
        notifyTaskDelete(email, taskId);
    }

    @Transactional
    public Map<String, Object> updateTaskStatus(String email, Long taskId, String status) {
        Task task = getTaskForUser(email, taskId);
        task.setStatus(Status.valueOf(status.toUpperCase()));
        Task saved = taskRepository.save(task);
        notifyTaskUpdate(email, "TASK_UPDATED", saved);
        return toMap(saved);
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getTask(String email, Long taskId) {
        Task task = getTaskForUser(email, taskId);
        return toMap(task);
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getDashboardStats(String email) {
        User user = getUserByEmail(email);
        Long userId = user.getId();
        Map<String, Object> stats = new HashMap<>();
        stats.put("total", taskRepository.countByUserIdAndStatus(userId, Status.PENDING)
            + taskRepository.countByUserIdAndStatus(userId, Status.IN_PROGRESS)
            + taskRepository.countByUserIdAndStatus(userId, Status.COMPLETED));
        stats.put("pending", taskRepository.countByUserIdAndStatus(userId, Status.PENDING));
        stats.put("inProgress", taskRepository.countByUserIdAndStatus(userId, Status.IN_PROGRESS));
        stats.put("completed", taskRepository.countByUserIdAndStatus(userId, Status.COMPLETED));
        stats.put("overdue", taskRepository.countOverdueTasks(userId));
        return stats;
    }

    private Task getTaskForUser(String email, Long taskId) {
        User user = getUserByEmail(email);
        return taskRepository.findByIdAndUserId(taskId, user.getId())
            .orElseThrow(() -> new ResourceNotFoundException("Task not found with id: " + taskId));
    }

    private User getUserByEmail(String email) {
        return userRepository.findByEmail(email)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    private String getSortField(String sortBy) {
        return switch (sortBy != null ? sortBy.toLowerCase() : "createdat") {
            case "title" -> "title";
            case "duedate" -> "dueDate";
            case "priority" -> "priority";
            case "status" -> "status";
            case "updatedat" -> "updatedAt";
            default -> "createdAt";
        };
    }

    private Map<String, Object> toMap(Task task) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", task.getId());
        map.put("title", task.getTitle());
        map.put("description", task.getDescription());
        map.put("status", task.getStatus().name());
        map.put("priority", task.getPriority().name());
        map.put("dueDate", task.getDueDate());
        map.put("createdAt", task.getCreatedAt());
        map.put("updatedAt", task.getUpdatedAt());
        return map;
    }

    private Map<String, Object> buildPageResponse(Page<Task> page) {
        Map<String, Object> response = new HashMap<>();
        response.put("tasks", page.getContent().stream().map(this::toMap).toList());
        response.put("currentPage", page.getNumber());
        response.put("totalPages", page.getTotalPages());
        response.put("totalElements", page.getTotalElements());
        response.put("size", page.getSize());
        return response;
    }

    private void notifyTaskUpdate(String email, String eventType, Task task) {
        Map<String, Object> event = new HashMap<>();
        event.put("type", eventType);
        event.put("task", toMap(task));
        messagingTemplate.convertAndSendToUser(email, "/queue/tasks", event);
    }

    private void notifyTaskDelete(String email, Long taskId) {
        Map<String, Object> event = new HashMap<>();
        event.put("type", "TASK_DELETED");
        event.put("taskId", taskId);
        messagingTemplate.convertAndSendToUser(email, "/queue/tasks", event);
    }
}
