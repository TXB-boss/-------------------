package com.education.studentcenter.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@TableName("note_history")
public class NoteHistory {
    @TableId(type = IdType.AUTO)
    private Long id;

    private Long noteId;

    private Integer version;

    private String title;

    private String content;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createTime;
}
