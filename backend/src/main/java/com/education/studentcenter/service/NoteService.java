package com.education.studentcenter.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.education.studentcenter.entity.Note;
import com.education.studentcenter.entity.NoteHistory;
import com.education.studentcenter.entity.NoteTag;

import java.util.List;
import java.util.Map;

public interface NoteService extends IService<Note> {
    Page<Map<String, Object>> getMyNotes(Long userId, Integer page, Integer size, Long courseId, String keyword, Long tagId, Boolean isFavorite);
    Note createNote(Long userId, Note note, List<Long> tagIds);
    Note updateNote(Long userId, Long noteId, Note note, List<Long> tagIds);
    boolean deleteNote(Long userId, Long noteId);
    boolean toggleTop(Long userId, Long noteId, Boolean isTop);
    boolean toggleFavorite(Long userId, Long noteId, Boolean isFavorite);
    Map<String, Object> getNoteDetail(Long userId, Long noteId);
    List<NoteHistory> getNoteHistory(Long userId, Long noteId);
    boolean restoreNote(Long userId, Long noteId, Long historyId);
    Map<String, Object> shareNote(Long userId, Long noteId, Boolean isPublic);
    Note getSharedNote(String shareToken);
    List<NoteTag> getMyTags(Long userId);
    NoteTag createTag(Long userId, NoteTag tag);
    boolean deleteTag(Long userId, Long tagId);
}
