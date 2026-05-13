package com.education.studentcenter.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.education.studentcenter.entity.Note;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface NoteMapper extends BaseMapper<Note> {
}
