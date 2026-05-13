package com.education.studentcenter.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("wrong_question")
public class WrongQuestion {
    @TableId(type = IdType.AUTO)
    private Long id;

    private Long userId;

    private Long questionId;

    private String questionType;

    private Long courseId;

    private Long knowledgePointId;

    private String wrongAnswer;

    private LocalDateTime wrongTime;

    private Integer wrongCount;

    private Integer isMastered;

    private LocalDateTime lastRetryTime;
}
