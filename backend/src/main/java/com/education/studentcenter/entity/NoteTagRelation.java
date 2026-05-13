package com.education.studentcenter.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

@Data
@TableName("note_tag_relation")
public class NoteTagRelation {
    @TableId(type = IdType.AUTO)
    private Long id;

    private Long noteId;

    private Long tagId;
}
