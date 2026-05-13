package com.education.studentcenter.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.education.studentcenter.common.Result;
import com.education.studentcenter.entity.Course;
import com.education.studentcenter.entity.LearningBehavior;
import com.education.studentcenter.service.LearningProgressService;
import com.education.studentcenter.service.LearningRecordService;
import com.education.studentcenter.service.CourseService;
import com.education.studentcenter.util.UserContextUtil;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.io.OutputStream;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/learning")
@RequiredArgsConstructor
public class LearningController {
    private final LearningProgressService learningProgressService;
    private final LearningRecordService learningRecordService;
    private final CourseService courseService;
    private static final DateTimeFormatter FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

    @PostMapping("/progress")
    public Result<String> saveProgress(@RequestBody Map<String, Object> params) {
        Long userId = UserContextUtil.getCurrentUserId();
        Long sectionId = Long.valueOf(params.get("sectionId").toString());
        Integer position = Integer.valueOf(params.get("position").toString());
        Integer duration = params.containsKey("duration") ? Integer.valueOf(params.get("duration").toString()) : null;

        boolean success = learningProgressService.updateProgress(sectionId, userId, position, duration);
        return success ? Result.success("进度保存成功") : Result.error("进度保存失败");
    }

    @PostMapping("/progress/complete")
    public Result<String> completeProgress(@RequestBody Map<String, Object> params) {
        Long userId = UserContextUtil.getCurrentUserId();
        Long sectionId = Long.valueOf(params.get("sectionId").toString());

        boolean success = learningProgressService.completeProgress(sectionId, userId);
        return success ? Result.success("学习完成") : Result.error("操作失败");
    }

    @GetMapping("/progress/{courseId}")
    public Result<Map<String, Object>> getCourseProgress(@PathVariable Long courseId) {
        Long userId = UserContextUtil.getCurrentUserId();
        Map<String, Object> progress = learningProgressService.getCourseProgress(courseId, userId);
        return Result.success(progress);
    }

    @GetMapping("/records")
    public Result<Page<LearningBehavior>> getLearningRecords(
            @RequestParam(required = false) Long courseId,
            @RequestParam(required = false) String startTime,
            @RequestParam(required = false) String endTime,
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size) {
        Long userId = UserContextUtil.getCurrentUserId();
        Page<LearningBehavior> records = learningRecordService.getMyRecords(userId, courseId, startTime, endTime, page, size);
        return Result.success(records);
    }

    @GetMapping("/records/export")
    public void exportRecords(
            @RequestParam(required = false) Long courseId,
            @RequestParam(required = false) String startTime,
            @RequestParam(required = false) String endTime,
            HttpServletResponse response) throws IOException {
        Long userId = UserContextUtil.getCurrentUserId();
        
        LambdaQueryWrapper<LearningBehavior> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(LearningBehavior::getUserId, userId);
        if (courseId != null) {
            wrapper.eq(LearningBehavior::getCourseId, courseId);
        }
        if (startTime != null && !startTime.isEmpty()) {
            try {
                LocalDateTime start = LocalDateTime.parse(startTime, FORMATTER);
                wrapper.ge(LearningBehavior::getCreateTime, start);
            } catch (Exception e) {
            }
        }
        if (endTime != null && !endTime.isEmpty()) {
            try {
                LocalDateTime end = LocalDateTime.parse(endTime, FORMATTER);
                wrapper.le(LearningBehavior::getCreateTime, end);
            } catch (Exception e) {
            }
        }
        wrapper.orderByDesc(LearningBehavior::getCreateTime);
        List<LearningBehavior> records = learningRecordService.list(wrapper);
        
        if (records == null || records.isEmpty()) {
            response.setContentType("application/json;charset=UTF-8");
            response.getWriter().write("{\"code\":500,\"message\":\"暂无学习记录数据\"}");
            return;
        }

        try (Workbook workbook = new XSSFWorkbook()) {
            Sheet sheet = workbook.createSheet("学习记录");
            
            String[] behaviorTypeMap = {"", "进入学习", "退出学习", "学习进度", "完成学习"};
            String[] behaviorTypeKey = {"", "enter", "leave", "progress", "complete"};
            
            Row headerRow = sheet.createRow(0);
            String[] headers = {"课程", "操作类型", "学习时长(秒)", "学习时间", "详情"};
            for (int i = 0; i < headers.length; i++) {
                Cell cell = headerRow.createCell(i);
                cell.setCellValue(headers[i]);
                CellStyle headerStyle = workbook.createCellStyle();
                Font headerFont = workbook.createFont();
                headerFont.setBold(true);
                headerStyle.setFont(headerFont);
                cell.setCellStyle(headerStyle);
            }
            
            int rowNum = 1;
            
            for (LearningBehavior record : records) {
                Row row = sheet.createRow(rowNum++);
                String courseName = "-";
                if (record.getCourseId() != null) {
                    Course course = courseService.getById(record.getCourseId());
                    if (course != null) {
                        courseName = course.getName();
                    }
                }
                row.createCell(0).setCellValue(courseName);
                String typeText = record.getBehaviorType();
                for (int i = 0; i < behaviorTypeKey.length; i++) {
                    if (behaviorTypeKey[i].equals(record.getBehaviorType())) {
                        typeText = behaviorTypeMap[i];
                        break;
                    }
                }
                row.createCell(1).setCellValue(typeText);
                row.createCell(2).setCellValue(record.getDuration() != null ? record.getDuration() : 0);
                row.createCell(3).setCellValue(record.getCreateTime() != null ? record.getCreateTime().format(FORMATTER) : "");
                row.createCell(4).setCellValue(record.getDetails() != null ? record.getDetails() : "");
            }
            
            for (int i = 0; i < headers.length; i++) {
                sheet.autoSizeColumn(i);
            }
            
            response.setContentType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
            String fileName = URLEncoder.encode("学习记录", StandardCharsets.UTF_8).replaceAll("\\+", "%20");
            response.setHeader("Content-Disposition", "attachment; filename*=UTF-8''" + fileName + ".xlsx");
            
            try (OutputStream outputStream = response.getOutputStream()) {
                workbook.write(outputStream);
            }
        }
    }
}
