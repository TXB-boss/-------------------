package com.education.studentcenter.controller;

import com.education.studentcenter.common.Result;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/upload")
public class FileController {

    @Value("${file.upload.path:./uploads}")
    private String uploadPath;

    @Value("${server.servlet.context-path:}")
    private String contextPath;

    @PostMapping
    public Result<Map<String, String>> upload(@RequestParam("file") MultipartFile file) {
        if (file.isEmpty()) {
            return Result.error("请选择要上传的文件");
        }

        try {
            String originalFilename = file.getOriginalFilename();
            String extension = originalFilename != null 
                ? originalFilename.substring(originalFilename.lastIndexOf(".")) 
                : "";
            
            String datePath = new SimpleDateFormat("yyyy/MM/dd").format(new Date());
            String savePath = uploadPath + File.separator + datePath;
            
            File directory = new File(savePath);
            if (!directory.exists()) {
                directory.mkdirs();
            }
            
            String newFileName = UUID.randomUUID().toString() + extension;
            Path filePath = Paths.get(savePath, newFileName);
            Files.copy(file.getInputStream(), filePath);
            
            String fileUrl = contextPath + "/uploads/" + datePath + "/" + newFileName;
            
            Map<String, String> result = new HashMap<>();
            result.put("url", fileUrl);
            result.put("filename", originalFilename);
            
            return Result.success(result);
        } catch (IOException e) {
            e.printStackTrace();
            return Result.error("文件上传失败: " + e.getMessage());
        }
    }
}
