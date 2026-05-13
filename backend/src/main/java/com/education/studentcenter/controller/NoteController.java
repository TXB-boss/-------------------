package com.education.studentcenter.controller;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.education.studentcenter.common.Result;
import com.education.studentcenter.entity.Note;
import com.education.studentcenter.entity.NoteHistory;
import com.education.studentcenter.entity.NoteTag;
import com.education.studentcenter.service.NoteService;
import com.education.studentcenter.util.UserContextUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/notes")
@RequiredArgsConstructor
public class NoteController {
    private final NoteService noteService;

    @GetMapping("/my")
    public Result<Page<Map<String, Object>>> getMyNotes(
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size,
            @RequestParam(required = false) Long courseId,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Long tagId,
            @RequestParam(required = false) Boolean isFavorite) {
        Long userId = UserContextUtil.getCurrentUserId();
        Page<Map<String, Object>> notes = noteService.getMyNotes(userId, page, size, courseId, keyword, tagId, isFavorite);
        return Result.success(notes);
    }

    @GetMapping("/{id}")
    public Result<Map<String, Object>> getNoteDetail(@PathVariable Long id) {
        Long userId = UserContextUtil.getCurrentUserId();
        Map<String, Object> note = noteService.getNoteDetail(userId, id);
        return note != null ? Result.success(note) : Result.error("笔记不存在");
    }

    @PostMapping
    public Result<Note> createNote(@RequestBody Map<String, Object> request) {
        System.out.println("接收到创建笔记请求: " + request);
        Long userId = UserContextUtil.getCurrentUserId();
        Note note = new Note();
        note.setTitle((String) request.get("title"));
        note.setContent((String) request.get("content"));
        note.setCourseId(request.get("courseId") != null ? Long.valueOf(request.get("courseId").toString()) : null);
        note.setChapterId(request.get("chapterId") != null ? Long.valueOf(request.get("chapterId").toString()) : null);
        note.setSectionId(request.get("sectionId") != null ? Long.valueOf(request.get("sectionId").toString()) : null);
        note.setKnowledgePointId(request.get("knowledgePointId") != null ? Long.valueOf(request.get("knowledgePointId").toString()) : null);
        
        @SuppressWarnings("unchecked")
        List<Object> tagIdObjects = (List<Object>) request.get("tagIds");
        List<Long> tagIds = new java.util.ArrayList<>();
        if (tagIdObjects != null) {
            for (Object obj : tagIdObjects) {
                if (obj != null) {
                    tagIds.add(Long.valueOf(obj.toString()));
                }
            }
        }
        System.out.println("处理后的 tagIds: " + tagIds);
        
        Note createdNote = noteService.createNote(userId, note, tagIds);
        return Result.success(createdNote);
    }

    @PutMapping("/{id}")
    public Result<Note> updateNote(@PathVariable Long id, @RequestBody Map<String, Object> request) {
        System.out.println("接收到更新笔记请求: " + request);
        Long userId = UserContextUtil.getCurrentUserId();
        Note note = new Note();
        note.setTitle((String) request.get("title"));
        note.setContent((String) request.get("content"));
        note.setCourseId(request.get("courseId") != null ? Long.valueOf(request.get("courseId").toString()) : null);
        note.setChapterId(request.get("chapterId") != null ? Long.valueOf(request.get("chapterId").toString()) : null);
        note.setSectionId(request.get("sectionId") != null ? Long.valueOf(request.get("sectionId").toString()) : null);
        note.setKnowledgePointId(request.get("knowledgePointId") != null ? Long.valueOf(request.get("knowledgePointId").toString()) : null);
        
        @SuppressWarnings("unchecked")
        List<Object> tagIdObjects = (List<Object>) request.get("tagIds");
        List<Long> tagIds = new java.util.ArrayList<>();
        if (tagIdObjects != null) {
            for (Object obj : tagIdObjects) {
                if (obj != null) {
                    tagIds.add(Long.valueOf(obj.toString()));
                }
            }
        }
        System.out.println("处理后的 tagIds: " + tagIds);
        
        Note updatedNote = noteService.updateNote(userId, id, note, tagIds);
        return updatedNote != null ? Result.success(updatedNote) : Result.error("笔记不存在");
    }

    @DeleteMapping("/{id}")
    public Result<Void> deleteNote(@PathVariable Long id) {
        Long userId = UserContextUtil.getCurrentUserId();
        boolean deleted = noteService.deleteNote(userId, id);
        return deleted ? Result.success() : Result.error("笔记不存在");
    }

    @PostMapping("/{id}/toggle-top")
    public Result<Void> toggleTop(@PathVariable Long id, @RequestBody Map<String, Boolean> request) {
        Long userId = UserContextUtil.getCurrentUserId();
        boolean isTop = request.get("isTop");
        boolean toggled = noteService.toggleTop(userId, id, isTop);
        return toggled ? Result.success() : Result.error("笔记不存在");
    }

    @PostMapping("/{id}/toggle-favorite")
    public Result<Void> toggleFavorite(@PathVariable Long id, @RequestBody Map<String, Boolean> request) {
        Long userId = UserContextUtil.getCurrentUserId();
        boolean isFavorite = request.get("isFavorite");
        boolean toggled = noteService.toggleFavorite(userId, id, isFavorite);
        return toggled ? Result.success() : Result.error("笔记不存在");
    }

    @GetMapping("/{id}/history")
    public Result<List<NoteHistory>> getNoteHistory(@PathVariable Long id) {
        Long userId = UserContextUtil.getCurrentUserId();
        List<NoteHistory> history = noteService.getNoteHistory(userId, id);
        return Result.success(history);
    }

    @PostMapping("/{id}/restore/{historyId}")
    public Result<Void> restoreNote(@PathVariable Long id, @PathVariable Long historyId) {
        Long userId = UserContextUtil.getCurrentUserId();
        boolean restored = noteService.restoreNote(userId, id, historyId);
        return restored ? Result.success() : Result.error("恢复失败");
    }

    @PostMapping("/{id}/share")
    public Result<Map<String, Object>> shareNote(@PathVariable Long id, @RequestBody Map<String, Boolean> request) {
        Long userId = UserContextUtil.getCurrentUserId();
        boolean isPublic = request.get("isPublic");
        Map<String, Object> result = noteService.shareNote(userId, id, isPublic);
        return result != null ? Result.success(result) : Result.error("分享失败");
    }

    @GetMapping("/shared/{shareToken}")
    public Result<Note> getSharedNote(@PathVariable String shareToken) {
        Note note = noteService.getSharedNote(shareToken);
        return note != null ? Result.success(note) : Result.error("笔记不存在或未公开");
    }

    @GetMapping("/tags/my")
    public Result<List<NoteTag>> getMyTags() {
        Long userId = UserContextUtil.getCurrentUserId();
        List<NoteTag> tags = noteService.getMyTags(userId);
        return Result.success(tags);
    }

    @PostMapping("/tags")
    public Result<NoteTag> createTag(@RequestBody NoteTag tag) {
        System.out.println("接收到创建标签请求: " + tag);
        Long userId = UserContextUtil.getCurrentUserId();
        NoteTag createdTag = noteService.createTag(userId, tag);
        System.out.println("返回创建的标签: " + createdTag);
        return Result.success(createdTag);
    }

    @DeleteMapping("/tags/{tagId}")
    public Result<Void> deleteTag(@PathVariable Long tagId) {
        Long userId = UserContextUtil.getCurrentUserId();
        boolean deleted = noteService.deleteTag(userId, tagId);
        return deleted ? Result.success() : Result.error("标签不存在");
    }
}
