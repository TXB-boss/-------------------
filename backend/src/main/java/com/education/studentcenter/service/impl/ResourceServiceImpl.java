package com.education.studentcenter.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.education.studentcenter.dto.ResourceFavoriteVO;
import com.education.studentcenter.dto.ResourceHistoryVO;
import com.education.studentcenter.entity.*;
import com.education.studentcenter.mapper.*;
import com.education.studentcenter.service.ResourceService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ResourceServiceImpl extends ServiceImpl<ResourceMapper, Resource> implements ResourceService {
    private final KnowledgePointMapper knowledgePointMapper;
    private final ResourceCategoryMapper resourceCategoryMapper;
    private final ResourceFavoriteMapper resourceFavoriteMapper;
    private final ResourceHistoryMapper resourceHistoryMapper;

    @Override
    public Page<Resource> getResourceList(Integer page, Integer size, String type, Long categoryId, Long courseId) {
        Page<Resource> pageParam = new Page<>(page, size);
        LambdaQueryWrapper<Resource> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Resource::getIsPublic, 1)
               .eq(Resource::getDeleted, 0)
               .orderByDesc(Resource::getCreateTime);

        if (type != null && !type.isEmpty()) {
            wrapper.eq(Resource::getType, type);
        }
        if (categoryId != null) {
            wrapper.eq(Resource::getCategoryId, categoryId);
        }
        if (courseId != null) {
            wrapper.eq(Resource::getCourseId, courseId);
        }

        return this.page(pageParam, wrapper);
    }

    @Override
    public Page<Resource> searchResources(String keyword, Integer page, Integer size) {
        Page<Resource> pageParam = new Page<>(page, size);
        LambdaQueryWrapper<Resource> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Resource::getIsPublic, 1)
               .eq(Resource::getDeleted, 0)
               .and(w -> w.like(Resource::getTitle, keyword)
                      .or()
                      .like(Resource::getDescription, keyword))
               .orderByDesc(Resource::getCreateTime);
        return this.page(pageParam, wrapper);
    }

    @Override
    public List<KnowledgePoint> getKnowledgePointTree() {
        LambdaQueryWrapper<KnowledgePoint> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(KnowledgePoint::getDeleted, 0)
               .orderByAsc(KnowledgePoint::getSortOrder);
        List<KnowledgePoint> allPoints = knowledgePointMapper.selectList(wrapper);
        return buildKnowledgePointTree(allPoints, 0L);
    }

    private List<KnowledgePoint> buildKnowledgePointTree(List<KnowledgePoint> allPoints, Long parentId) {
        List<KnowledgePoint> tree = new ArrayList<>();
        for (KnowledgePoint point : allPoints) {
            if ((parentId == 0L && (point.getParentId() == null || point.getParentId() == 0L)) 
                || (parentId != 0L && point.getParentId() != null && point.getParentId().equals(parentId))) {
                point.setChildren(buildKnowledgePointTree(allPoints, point.getId()));
                tree.add(point);
            }
        }
        return tree;
    }

    @Override
    public List<ResourceCategory> getCategoryTree() {
        LambdaQueryWrapper<ResourceCategory> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ResourceCategory::getIsDeleted, 0)
               .orderByAsc(ResourceCategory::getSortOrder);
        List<ResourceCategory> allCategories = resourceCategoryMapper.selectList(wrapper);
        return buildCategoryTree(allCategories, 0L);
    }

    private List<ResourceCategory> buildCategoryTree(List<ResourceCategory> allCategories, Long parentId) {
        List<ResourceCategory> tree = new ArrayList<>();
        for (ResourceCategory category : allCategories) {
            if ((parentId == 0L && (category.getParentId() == null || category.getParentId() == 0L)) 
                || (parentId != 0L && category.getParentId() != null && category.getParentId().equals(parentId))) {
                category.setChildren(buildCategoryTree(allCategories, category.getId()));
                tree.add(category);
            }
        }
        return tree;
    }

    @Override
    @Transactional
    public boolean addFavorite(Long userId, Long resourceId) {
        if (isFavorite(userId, resourceId)) {
            return true;
        }
        ResourceFavorite favorite = new ResourceFavorite();
        favorite.setUserId(userId);
        favorite.setResourceId(resourceId);
        return resourceFavoriteMapper.insert(favorite) > 0;
    }

    @Override
    @Transactional
    public boolean removeFavorite(Long userId, Long resourceId) {
        LambdaQueryWrapper<ResourceFavorite> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ResourceFavorite::getUserId, userId)
               .eq(ResourceFavorite::getResourceId, resourceId);
        return resourceFavoriteMapper.delete(wrapper) > 0;
    }

    @Override
    public boolean isFavorite(Long userId, Long resourceId) {
        LambdaQueryWrapper<ResourceFavorite> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ResourceFavorite::getUserId, userId)
               .eq(ResourceFavorite::getResourceId, resourceId);
        return resourceFavoriteMapper.selectCount(wrapper) > 0;
    }

    @Override
    public Page<ResourceFavoriteVO> getFavorites(Long userId, Integer page, Integer size) {
        Page<ResourceFavorite> pageParam = new Page<>(page, size);
        LambdaQueryWrapper<ResourceFavorite> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ResourceFavorite::getUserId, userId)
               .orderByDesc(ResourceFavorite::getCreateTime);
        Page<ResourceFavorite> favoritePage = resourceFavoriteMapper.selectPage(pageParam, wrapper);
        
        Page<ResourceFavoriteVO> voPage = new Page<>(favoritePage.getCurrent(), favoritePage.getSize(), favoritePage.getTotal());
        List<ResourceFavoriteVO> voList = favoritePage.getRecords().stream().map(favorite -> {
            ResourceFavoriteVO vo = new ResourceFavoriteVO();
            BeanUtils.copyProperties(favorite, vo);
            Resource resource = this.getById(favorite.getResourceId());
            vo.setResource(resource);
            return vo;
        }).collect(Collectors.toList());
        voPage.setRecords(voList);
        return voPage;
    }

    @Override
    @Transactional
    public boolean addHistory(Long userId, Long resourceId, Integer viewDuration, Integer lastPosition) {
        LambdaQueryWrapper<ResourceHistory> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ResourceHistory::getUserId, userId)
               .eq(ResourceHistory::getResourceId, resourceId);
        ResourceHistory history = resourceHistoryMapper.selectOne(wrapper);
        
        if (history != null) {
            if (viewDuration != null) {
                history.setViewDuration((history.getViewDuration() == null ? 0 : history.getViewDuration()) + viewDuration);
            }
            if (lastPosition != null) {
                history.setLastPosition(lastPosition);
            }
            return resourceHistoryMapper.updateById(history) > 0;
        } else {
            history = new ResourceHistory();
            history.setUserId(userId);
            history.setResourceId(resourceId);
            history.setViewDuration(viewDuration != null ? viewDuration : 0);
            history.setLastPosition(lastPosition != null ? lastPosition : 0);
            return resourceHistoryMapper.insert(history) > 0;
        }
    }

    @Override
    public Page<ResourceHistoryVO> getHistory(Long userId, Integer page, Integer size) {
        Page<ResourceHistory> pageParam = new Page<>(page, size);
        LambdaQueryWrapper<ResourceHistory> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ResourceHistory::getUserId, userId)
               .orderByDesc(ResourceHistory::getCreateTime);
        Page<ResourceHistory> historyPage = resourceHistoryMapper.selectPage(pageParam, wrapper);
        
        Page<ResourceHistoryVO> voPage = new Page<>(historyPage.getCurrent(), historyPage.getSize(), historyPage.getTotal());
        List<ResourceHistoryVO> voList = historyPage.getRecords().stream().map(history -> {
            ResourceHistoryVO vo = new ResourceHistoryVO();
            BeanUtils.copyProperties(history, vo);
            Resource resource = this.getById(history.getResourceId());
            vo.setResource(resource);
            return vo;
        }).collect(Collectors.toList());
        voPage.setRecords(voList);
        return voPage;
    }

    @Override
    @Transactional
    public boolean clearHistory(Long userId) {
        LambdaQueryWrapper<ResourceHistory> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ResourceHistory::getUserId, userId);
        return resourceHistoryMapper.delete(wrapper) > 0;
    }

    @Override
    public Resource getResourceDetail(Long id) {
        Resource resource = this.getById(id);
        if (resource != null) {
            if (resource.getViewCount() == null) {
                resource.setViewCount(0);
            }
            resource.setViewCount(resource.getViewCount() + 1);
            this.updateById(resource);
        }
        return resource;
    }
}
