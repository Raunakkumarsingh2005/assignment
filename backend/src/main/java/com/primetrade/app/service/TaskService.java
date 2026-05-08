package com.primetrade.app.service;

import com.primetrade.app.dto.task.TaskRequest;
import com.primetrade.app.dto.task.TaskResponse;
import com.primetrade.app.entity.Role;
import com.primetrade.app.entity.Task;
import com.primetrade.app.entity.User;
import com.primetrade.app.exception.ResourceNotFoundException;
import com.primetrade.app.exception.UnauthorizedException;
import com.primetrade.app.repository.TaskRepository;
import com.primetrade.app.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class TaskService {

    private final TaskRepository taskRepository;
    private final UserRepository userRepository;

    public List<TaskResponse> getAllTasks(String userEmail) {
        User currentUser = getUserByEmail(userEmail);

        List<Task> tasks = currentUser.getRole() == Role.ADMIN
                ? taskRepository.findAll()
                : taskRepository.findByOwner(currentUser);

        return tasks.stream().map(this::toResponse).toList();
    }

    public TaskResponse getTaskById(Long id, String userEmail) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found with id: " + id));
        User currentUser = getUserByEmail(userEmail);
        checkOwnership(task, currentUser);
        return toResponse(task);
    }

    @Transactional
    public TaskResponse createTask(TaskRequest request, String userEmail) {
        User owner = getUserByEmail(userEmail);

        Task task = Task.builder()
                .title(request.getTitle().trim())
                .description(request.getDescription())
                .status(request.getStatus())
                .priority(request.getPriority())
                .dueDate(request.getDueDate())
                .owner(owner)
                .build();

        return toResponse(taskRepository.save(task));
    }

    @Transactional
    public TaskResponse updateTask(Long id, TaskRequest request, String userEmail) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found with id: " + id));

        User currentUser = getUserByEmail(userEmail);
        checkOwnership(task, currentUser);

        task.setTitle(request.getTitle().trim());
        task.setDescription(request.getDescription());
        task.setStatus(request.getStatus());
        task.setPriority(request.getPriority());
        task.setDueDate(request.getDueDate());

        return toResponse(taskRepository.save(task));
    }

    @Transactional
    public void deleteTask(Long id, String userEmail) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found with id: " + id));

        User currentUser = getUserByEmail(userEmail);
        checkOwnership(task, currentUser);
        taskRepository.delete(task);
    }

    private void checkOwnership(Task task, User user) {
        if (user.getRole() != Role.ADMIN && !task.getOwner().getId().equals(user.getId())) {
            throw new UnauthorizedException("You don't have permission to access this task");
        }
    }

    private User getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + email));
    }

    private TaskResponse toResponse(Task task) {
        return TaskResponse.builder()
                .id(task.getId())
                .title(task.getTitle())
                .description(task.getDescription())
                .status(task.getStatus())
                .priority(task.getPriority())
                .dueDate(task.getDueDate())
                .ownerId(task.getOwner().getId())
                .ownerUsername(task.getOwner().getUsername())
                .createdAt(task.getCreatedAt())
                .updatedAt(task.getUpdatedAt())
                .build();
    }
}
