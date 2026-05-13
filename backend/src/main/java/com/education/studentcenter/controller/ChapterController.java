package com.education.studentcenter.controller;

import com.education.studentcenter.common.Result;
import com.education.studentcenter.entity.Chapter;
import com.education.studentcenter.entity.Section;
import com.education.studentcenter.service.ChapterService;
import com.education.studentcenter.service.SectionService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/courses")
@RequiredArgsConstructor
public class ChapterController {
    private final ChapterService chapterService;
    private final SectionService sectionService;

    @GetMapping("/{courseId}/chapters")
    public Result<List<Map<String, Object>>> getChaptersWithSections(@PathVariable Long courseId) {
        List<Chapter> chapters = chapterService.getChaptersByCourseId(courseId);
        List<Map<String, Object>> result = new ArrayList<>();
        for (Chapter chapter : chapters) {
            Map<String, Object> map = new HashMap<>();
            map.put("id", chapter.getId());
            map.put("courseId", chapter.getCourseId());
            map.put("parentId", chapter.getParentId());
            map.put("title", chapter.getTitle());
            map.put("description", chapter.getDescription());
            map.put("sortOrder", chapter.getSortOrder());
            
            List<Section> sections = sectionService.getSectionsByChapterId(chapter.getId());
            map.put("sections", sections);
            
            result.add(map);
        }
        return Result.success(result);
    }

    @PutMapping("/chapters/{id}/complete")
    public Result<String> completeChapter(@PathVariable Long id) {
        return Result.success("章节完成");
    }
}
