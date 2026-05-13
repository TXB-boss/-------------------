package com.education.studentcenter.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.education.studentcenter.entity.*;
import com.education.studentcenter.mapper.*;
import com.education.studentcenter.service.NoteService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
@RequiredArgsConstructor
public class NoteServiceImpl extends ServiceImpl<NoteMapper, Note> implements NoteService {
    private final NoteTagMapper noteTagMapper;
    private final NoteTagRelationMapper noteTagRelationMapper;
    private final NoteHistoryMapper noteHistoryMapper;
    private final CourseMapper courseMapper;

    @Override
    public Page<Map<String, Object>> getMyNotes(Long userId, Integer page, Integer size, Long courseId, String keyword, Long tagId, Boolean isFavorite) {
        // 第一步：先查询所有符合条件的笔记ID（包括标签筛选）
        LambdaQueryWrapper<Note> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Note::getUserId, userId)
               .orderByDesc(Note::getIsTop)
               .orderByDesc(Note::getCreateTime);
        
        if (courseId != null) {
            wrapper.eq(Note::getCourseId, courseId);
        }
        
        if (isFavorite != null && isFavorite) {
            wrapper.eq(Note::getIsFavorite, 1);
        }
        
        if (keyword != null && !keyword.isEmpty()) {
            wrapper.and(w -> w.like(Note::getTitle, keyword)
                    .or()
                    .like(Note::getContent, keyword));
        }
        
        List<Note> allNotes = this.list(wrapper);
        
        // 第二步：筛选有匹配标签的笔记，保持原始排序
        List<Long> filteredNoteIds = new ArrayList<>();
        for (Note note : allNotes) {
            boolean shouldInclude = true;
            
            if (tagId != null) {
                LambdaQueryWrapper<NoteTagRelation> relationWrapper = new LambdaQueryWrapper<>();
                relationWrapper.eq(NoteTagRelation::getNoteId, note.getId());
                List<NoteTagRelation> relations = noteTagRelationMapper.selectList(relationWrapper);
                
                boolean hasMatch = false;
                for (NoteTagRelation relation : relations) {
                    NoteTag tag = noteTagMapper.selectById(relation.getTagId());
                    if (tag != null && tag.getId().equals(tagId)) {
                        hasMatch = true;
                        break;
                    }
                }
                
                shouldInclude = hasMatch;
            }
            
            if (shouldInclude) {
                filteredNoteIds.add(note.getId());
            }
        }
        
        // 第三步：计算分页
        int total = filteredNoteIds.size();
        int fromIndex = Math.min((page - 1) * size, total);
        int toIndex = Math.min(fromIndex + size, total);
        List<Long> pageNoteIds = filteredNoteIds.subList(fromIndex, toIndex);
        
        // 第四步：查询分页数据
        Page<Map<String, Object>> resultPage = new Page<>(page, size);
        resultPage.setTotal(total);
        
        List<Map<String, Object>> records = new ArrayList<>();
        for (Long noteId : pageNoteIds) {
            Note note = this.getById(noteId);
            if (note == null) continue;
            
            Map<String, Object> map = new HashMap<>();
            map.put("id", note.getId());
            map.put("title", note.getTitle());
            map.put("content", note.getContent() != null && note.getContent().length() > 200 
                    ? note.getContent().substring(0, 200) + "..." : note.getContent());
            map.put("isTop", note.getIsTop());
            map.put("isPublic", note.getIsPublic());
            map.put("isFavorite", note.getIsFavorite());
            map.put("viewCount", note.getViewCount());
            map.put("likeCount", note.getLikeCount());
            map.put("createTime", note.getCreateTime());
            map.put("updateTime", note.getUpdateTime());
            map.put("courseId", note.getCourseId());
            
            if (note.getCourseId() != null) {
                Course course = courseMapper.selectById(note.getCourseId());
                if (course != null) {
                    map.put("courseName", course.getName());
                }
            }
            
            LambdaQueryWrapper<NoteTagRelation> relationWrapper = new LambdaQueryWrapper<>();
            relationWrapper.eq(NoteTagRelation::getNoteId, note.getId());
            List<NoteTagRelation> relations = noteTagRelationMapper.selectList(relationWrapper);
            System.out.println("笔记 " + note.getId() + " 查询到标签关系数: " + relations.size());
            
            List<NoteTag> tags = new ArrayList<>();
            for (NoteTagRelation relation : relations) {
                NoteTag tag = noteTagMapper.selectById(relation.getTagId());
                System.out.println("查询标签 tagId=" + relation.getTagId() + ", 结果: " + tag);
                if (tag != null) {
                    tags.add(tag);
                }
            }
            System.out.println("笔记 " + note.getId() + " 最终标签数: " + tags.size());
            map.put("tags", tags);
            
            records.add(map);
        }
        
        resultPage.setRecords(records);
        resultPage.setSize(size);
        resultPage.setCurrent(page);
        
        return resultPage;
    }

    @Override
    @Transactional
    public Note createNote(Long userId, Note note, List<Long> tagIds) {
        System.out.println("createNote 接收到的参数: userId=" + userId + ", tagIds=" + tagIds);
        note.setUserId(userId);
        note.setIsTop(0);
        note.setIsPublic(0);
        note.setIsFavorite(0);
        note.setViewCount(0);
        note.setLikeCount(0);
        this.save(note);
        System.out.println("笔记保存成功，ID: " + note.getId());
        
        saveNoteTags(note.getId(), tagIds);
        saveNoteHistory(note, 1);
        
        return note;
    }

    @Override
    @Transactional
    public Note updateNote(Long userId, Long noteId, Note note, List<Long> tagIds) {
        Note existingNote = this.getById(noteId);
        if (existingNote == null || !existingNote.getUserId().equals(userId)) {
            return null;
        }
        
        LambdaQueryWrapper<NoteHistory> historyWrapper = new LambdaQueryWrapper<>();
        historyWrapper.eq(NoteHistory::getNoteId, noteId)
                     .orderByDesc(NoteHistory::getVersion)
                     .last("LIMIT 1");
        NoteHistory lastHistory = noteHistoryMapper.selectOne(historyWrapper);
        int newVersion = lastHistory != null ? lastHistory.getVersion() + 1 : 2;
        
        existingNote.setTitle(note.getTitle());
        existingNote.setContent(note.getContent());
        existingNote.setCourseId(note.getCourseId());
        existingNote.setChapterId(note.getChapterId());
        existingNote.setSectionId(note.getSectionId());
        existingNote.setKnowledgePointId(note.getKnowledgePointId());
        this.updateById(existingNote);
        
        LambdaQueryWrapper<NoteTagRelation> relationWrapper = new LambdaQueryWrapper<>();
        relationWrapper.eq(NoteTagRelation::getNoteId, noteId);
        noteTagRelationMapper.delete(relationWrapper);
        
        saveNoteTags(noteId, tagIds);
        saveNoteHistory(existingNote, newVersion);
        
        return existingNote;
    }

    @Override
    @Transactional
    public boolean deleteNote(Long userId, Long noteId) {
        Note note = this.getById(noteId);
        if (note == null || !note.getUserId().equals(userId)) {
            return false;
        }
        
        LambdaQueryWrapper<NoteTagRelation> relationWrapper = new LambdaQueryWrapper<>();
        relationWrapper.eq(NoteTagRelation::getNoteId, noteId);
        noteTagRelationMapper.delete(relationWrapper);
        
        return this.removeById(noteId);
    }

    @Override
    public boolean toggleTop(Long userId, Long noteId, Boolean isTop) {
        Note note = this.getById(noteId);
        if (note == null || !note.getUserId().equals(userId)) {
            return false;
        }
        
        note.setIsTop(isTop ? 1 : 0);
        return this.updateById(note);
    }

    @Override
    public boolean toggleFavorite(Long userId, Long noteId, Boolean isFavorite) {
        Note note = this.getById(noteId);
        if (note == null || !note.getUserId().equals(userId)) {
            return false;
        }
        
        note.setIsFavorite(isFavorite ? 1 : 0);
        return this.updateById(note);
    }

    @Override
    public Map<String, Object> getNoteDetail(Long userId, Long noteId) {
        Note note = this.getById(noteId);
        if (note == null || !note.getUserId().equals(userId)) {
            return null;
        }
        
        Map<String, Object> result = new HashMap<>();
        result.put("id", note.getId());
        result.put("userId", note.getUserId());
        result.put("courseId", note.getCourseId());
        result.put("chapterId", note.getChapterId());
        result.put("sectionId", note.getSectionId());
        result.put("knowledgePointId", note.getKnowledgePointId());
        result.put("title", note.getTitle());
        result.put("content", note.getContent());
        result.put("isTop", note.getIsTop());
        result.put("isPublic", note.getIsPublic());
        result.put("isFavorite", note.getIsFavorite());
        result.put("shareToken", note.getShareToken());
        result.put("viewCount", note.getViewCount());
        result.put("likeCount", note.getLikeCount());
        result.put("createTime", note.getCreateTime());
        result.put("updateTime", note.getUpdateTime());
        
        LambdaQueryWrapper<NoteTagRelation> relationWrapper = new LambdaQueryWrapper<>();
        relationWrapper.eq(NoteTagRelation::getNoteId, noteId);
        List<NoteTagRelation> relations = noteTagRelationMapper.selectList(relationWrapper);
        
        List<NoteTag> tags = new ArrayList<>();
        for (NoteTagRelation relation : relations) {
            NoteTag tag = noteTagMapper.selectById(relation.getTagId());
            if (tag != null) {
                tags.add(tag);
            }
        }
        result.put("tags", tags);
        
        if (note.getViewCount() == null) {
            note.setViewCount(0);
        }
        note.setViewCount(note.getViewCount() + 1);
        this.updateById(note);
        
        return result;
    }

    @Override
    public List<NoteHistory> getNoteHistory(Long userId, Long noteId) {
        Note note = this.getById(noteId);
        if (note == null || !note.getUserId().equals(userId)) {
            return Collections.emptyList();
        }
        
        LambdaQueryWrapper<NoteHistory> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(NoteHistory::getNoteId, noteId)
               .orderByDesc(NoteHistory::getVersion);
        
        return noteHistoryMapper.selectList(wrapper);
    }

    @Override
    @Transactional
    public boolean restoreNote(Long userId, Long noteId, Long historyId) {
        Note note = this.getById(noteId);
        if (note == null || !note.getUserId().equals(userId)) {
            return false;
        }
        
        NoteHistory history = noteHistoryMapper.selectById(historyId);
        if (history == null || !history.getNoteId().equals(noteId)) {
            return false;
        }
        
        LambdaQueryWrapper<NoteHistory> historyWrapper = new LambdaQueryWrapper<>();
        historyWrapper.eq(NoteHistory::getNoteId, noteId)
                     .orderByDesc(NoteHistory::getVersion)
                     .last("LIMIT 1");
        NoteHistory lastHistory = noteHistoryMapper.selectOne(historyWrapper);
        int newVersion = lastHistory != null ? lastHistory.getVersion() + 1 : 2;
        
        saveNoteHistory(note, newVersion);
        
        note.setTitle(history.getTitle());
        note.setContent(history.getContent());
        this.updateById(note);
        
        return true;
    }

    @Override
    @Transactional
    public Map<String, Object> shareNote(Long userId, Long noteId, Boolean isPublic) {
        Note note = this.getById(noteId);
        if (note == null || !note.getUserId().equals(userId)) {
            return null;
        }
        
        note.setIsPublic(isPublic ? 1 : 0);
        
        if (isPublic && (note.getShareToken() == null || note.getShareToken().isEmpty())) {
            String token = UUID.randomUUID().toString().replace("-", "").substring(0, 16);
            note.setShareToken(token);
        }
        
        this.updateById(note);
        
        Map<String, Object> result = new HashMap<>();
        result.put("isPublic", note.getIsPublic());
        result.put("shareToken", note.getShareToken());
        
        return result;
    }

    @Override
    public Note getSharedNote(String shareToken) {
        LambdaQueryWrapper<Note> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Note::getShareToken, shareToken)
               .eq(Note::getIsPublic, 1);
        
        Note note = this.getOne(wrapper);
        if (note != null) {
            if (note.getViewCount() == null) {
                note.setViewCount(0);
            }
            note.setViewCount(note.getViewCount() + 1);
            this.updateById(note);
        }
        
        return note;
    }

    @Override
    public List<NoteTag> getMyTags(Long userId) {
        LambdaQueryWrapper<NoteTag> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(NoteTag::getUserId, userId)
               .eq(NoteTag::getIsDeleted, 0)
               .orderByAsc(NoteTag::getSortOrder)
               .orderByDesc(NoteTag::getCreateTime);
        
        return noteTagMapper.selectList(wrapper);
    }

    @Override
    public NoteTag createTag(Long userId, NoteTag tag) {
        System.out.println("创建标签: userId=" + userId + ", tag=" + tag);
        tag.setUserId(userId);
        tag.setIsDeleted(0);
        if (tag.getSortOrder() == null) {
            tag.setSortOrder(0);
        }
        if (tag.getColor() == null || tag.getColor().isEmpty()) {
            tag.setColor("#1890ff");
        }
        
        noteTagMapper.insert(tag);
        System.out.println("创建标签成功: " + tag);
        return tag;
    }

    @Override
    public boolean deleteTag(Long userId, Long tagId) {
        NoteTag tag = noteTagMapper.selectById(tagId);
        if (tag == null || !tag.getUserId().equals(userId)) {
            return false;
        }
        
        tag.setIsDeleted(1);
        noteTagMapper.updateById(tag);
        
        LambdaQueryWrapper<NoteTagRelation> relationWrapper = new LambdaQueryWrapper<>();
        relationWrapper.eq(NoteTagRelation::getTagId, tagId);
        noteTagRelationMapper.delete(relationWrapper);
        
        return true;
    }

    private void saveNoteTags(Long noteId, List<Long> tagIds) {
        System.out.println("保存标签: noteId=" + noteId + ", tagIds=" + tagIds);
        if (tagIds != null && !tagIds.isEmpty()) {
            for (Long tagId : tagIds) {
                NoteTagRelation relation = new NoteTagRelation();
                relation.setNoteId(noteId);
                relation.setTagId(tagId);
                noteTagRelationMapper.insert(relation);
                System.out.println("插入标签关系: noteId=" + noteId + ", tagId=" + tagId);
            }
        }
    }

    private void saveNoteHistory(Note note, int version) {
        NoteHistory history = new NoteHistory();
        history.setNoteId(note.getId());
        history.setVersion(version);
        history.setTitle(note.getTitle());
        history.setContent(note.getContent());
        noteHistoryMapper.insert(history);
    }
}
