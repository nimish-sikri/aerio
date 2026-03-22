package com.ai.based.fitness.activityservice.service;

import com.ai.based.fitness.activityservice.dto.ActivityRequest;
import com.ai.based.fitness.activityservice.dto.ActivityResponse;
import com.ai.based.fitness.activityservice.model.Activity;
import com.ai.based.fitness.activityservice.repository.ActivityRepository;
import java.util.List;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class ActivityService {

  private final ActivityRepository repository;
  private final UserValidationService userValidationService;
  private final KafkaTemplate<String, Activity> kafkaTemplate;

//  private final RabbitTemplate rabbitTemplate;

//  @Value("${rabbitmq.exchange.name}")
//  private String exchange;
//
//  @Value("${rabbitmq.routing.key}")
//  private String routingKey;

  @Value("${kafka.topic.name}")
  private String topicName;

  public ActivityResponse trackActivity(ActivityRequest request) {

    boolean isValidUser = userValidationService.validateUser(request.getUserId());
    if (!isValidUser) {
      throw new RuntimeException("Invalid User: " + request.getUserId());
    }

    Activity activity = Activity.builder()
            .userId(request.getUserId())
            .type(request.getType())
            .duration(request.getDuration())
            .caloriesBurned(request.getCaloriesBurned())
            .startTime(request.getStartTime())
            .additionalMetric(request.getAdditionalMetric())
            .build();

    Activity savedActivity = repository.save(activity);

//    Publish to RabbitMQ for AI processing
//    try {
//      rabbitTemplate.convertAndSend(exchange, routingKey, savedActivity);
//    } catch (Exception e) {
//      log.error("Failed to publish activity to RabbitMQ: ", e);
//    }

    //publish to Kafka for AI processing
    log.info("ABOUT TO PUBLISH ACTIVITY TO KAFKA, topic={}, activityId={}",
            topicName, savedActivity.getId());

    kafkaTemplate.send(topicName, savedActivity.getUserId(), savedActivity)
            .whenComplete((result, ex) -> {
              if (ex != null) {
                log.error(" FAILED to publish activity to Kafka", ex);
              } else {
                log.info(" SUCCESS published to Kafka. topic={}, partition={}, offset={}",
                        result.getRecordMetadata().topic(),
                        result.getRecordMetadata().partition(),
                        result.getRecordMetadata().offset());
              }
            });


    return mapToResponse(savedActivity);
  }

  public List<ActivityResponse> getUserActivities(String userId) {
    List<Activity> activities = repository.findByUserId(userId);
    return activities.stream().map((this::mapToResponse))
            .collect(Collectors.toList());
  }

  private ActivityResponse mapToResponse(Activity activity) {
    ActivityResponse response = new ActivityResponse();
    response.setId(activity.getId());
    response.setUserId(activity.getUserId());
    response.setType(activity.getType());
    response.setDuration(activity.getDuration());
    response.setCaloriesBurned(activity.getCaloriesBurned());
    response.setStartTime(activity.getStartTime());
    response.setAdditionalMetric(activity.getAdditionalMetric());
    response.setCreatedAt(activity.getCreatedAt());
    response.setUpdatedAt(activity.getUpdatedAt());

    return response;
  }

  public ActivityResponse getActivityById(String activityId) {
    return repository.findById(activityId)
            .map(this::mapToResponse)
            .orElseThrow(() -> new RuntimeException("Activity not found with ID: " + activityId));
  }

  public void deleteActivity(String activityId, String userId) {
    Activity activity = repository.findById(activityId)
            .orElseThrow(() -> new RuntimeException("Activity not found with ID: " + activityId));

    if (!activity.getUserId().equals(userId)) {
      throw new RuntimeException("Unauthorized delete attempt");
    }

    repository.deleteById(activityId);
    log.info("Deleted activity: {}", activityId);
  }

  public ActivityResponse updateActivity(String activityId, ActivityRequest request) {

    Activity activity = repository.findById(activityId)
            .orElseThrow(() -> new RuntimeException("Activity not found"));

    // security: ensure owner
    if (!activity.getUserId().equals(request.getUserId())) {
      throw new RuntimeException("Unauthorized update attempt");
    }

    // update fields
    activity.setType(request.getType());
    activity.setDuration(request.getDuration());
    activity.setCaloriesBurned(request.getCaloriesBurned());
    activity.setStartTime(request.getStartTime());
    activity.setAdditionalMetric(request.getAdditionalMetric());

    Activity updatedActivity = repository.save(activity);

    // 🔁 Re-trigger AI generation
    kafkaTemplate.send(topicName, updatedActivity.getUserId(), updatedActivity);

    log.info("Re-published updated activity {} to Kafka", activityId);

    return mapToResponse(updatedActivity);
  }

}
