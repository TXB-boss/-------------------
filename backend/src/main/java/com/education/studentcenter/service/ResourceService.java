package com.education.studentcenter.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.education.studentcenter.dto.ResourceFavoriteVO;
import com.education.studentcenter.dto.ResourceHistoryVO;
import com.education.studentcenter.entity.KnowledgePoint;
import com.education.studentcenter.entity.Resource;
import com.education.studentcenter.entity.ResourceCategory;
import com.education.studentcenter.entity.ResourceFavorite;
import com.education.studentcenter.entity.ResourceHistory;

import java.util.List;

public interface ResourceService extends IService<Resource> {
    Page<Resource> getResourceList(Integer page, Integer size, String type, Long categoryId, Long courseId);
    Page<Resource> searchResources(String keyword, Integer page, Integer size);
    List<KnowledgePoint> getKnowledgePointTree();
    List<ResourceCategory> getCategoryTree();
    boolean addFavorite(Long userId, Long resourceId);
    boolean removeFavorite(Long userId, Long resourceId);
    boolean isFavorite(Long userId, Long resourceId);
    Page<ResourceFavoriteVO> getFavorites(Long userId, Integer page, Integer size);
    boolean addHistory(Long userId, Long resourceId, Integer viewDuration, Integer lastPosition);
    Page<ResourceHistoryVO> getHistory(Long userId, Integer page, Integer size);
    boolean clearHistory(Long userId);
    Resource getResourceDetail(Long id);
}
