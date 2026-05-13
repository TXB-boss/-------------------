import { Layout, Menu, Card, Button, Space, message, Spin, Progress, Tag, Tooltip } from 'antd';
import { BookOutlined, PlayCircleOutlined, CheckCircleOutlined, ClockCircleOutlined, LeftOutlined, RightOutlined } from '@ant-design/icons';
import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { courseApi, learningApi } from '../../api';

const { Sider, Content } = Layout;

// 两个可靠的视频源
const RELIABLE_VIDEOS = [
  'https://www.w3schools.com/html/mov_bbb.mp4',
  'https://www.w3schools.com/html/movie.mp4'
];

export default function CourseLearning() {
  const { id } = useParams<{ id: string }>();
  const [loading, setLoading] = useState(false);
  const [chapters, setChapters] = useState<any[]>([]);
  const [selectedSection, setSelectedSection] = useState<any>(null);
  const [courseProgress, setCourseProgress] = useState<any>(null);
  const [progressMap, setProgressMap] = useState<Record<number, any>>({});
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);
  const progressTimerRef = useRef<number | null>(null);

  // 获取视频URL，交替使用两个可靠视频源
  const getVideoUrl = (index: number) => {
    return RELIABLE_VIDEOS[index % RELIABLE_VIDEOS.length];
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const [chaptersRes, progressRes] = await Promise.all([
        courseApi.getChapters(Number(id)),
        learningApi.getCourseProgress(Number(id))
      ]);
      
      if ((chaptersRes as any).code === 200) {
        const data = (chaptersRes as any).data;
        // 为每个小节设置可靠的视频源
        let sectionIndex = 0;
        const enhancedData = data.map((chapter: any) => ({
          ...chapter,
          sections: chapter.sections?.map((section: any) => ({
            ...section,
            resourceUrl: getVideoUrl(sectionIndex++)
          }))
        }));
        setChapters(enhancedData);
        if (enhancedData.length > 0 && enhancedData[0].sections && enhancedData[0].sections.length > 0) {
          setSelectedSection(enhancedData[0].sections[0]);
        }
      }
      
      if ((progressRes as any).code === 200) {
        const progressData = (progressRes as any).data;
        setCourseProgress(progressData);
        if (progressData.sections) {
          const map: Record<number, any> = {};
          progressData.sections.forEach((s: any) => {
            map[s.sectionId] = s;
          });
          setProgressMap(map);
        }
      }
    } catch (error) {
      message.error('加载课程失败');
    } finally {
      setLoading(false);
    }
  };

  // 刷新进度数据
  const refreshProgress = async () => {
    try {
      if (id) {
        const progressRes = await learningApi.getCourseProgress(Number(id));
        if ((progressRes as any).code === 200) {
          const progressData = (progressRes as any).data;
          setCourseProgress(progressData);
          if (progressData.sections) {
            const map: Record<number, any> = {};
            progressData.sections.forEach((s: any) => {
              map[s.sectionId] = s;
            });
            setProgressMap(map);
          }
          // 强制完全重新渲染
          setRefreshKey(prev => prev + 1);
        }
      }
    } catch (error) {
      console.error('刷新进度失败:', error);
    }
  };

  useEffect(() => {
    if (id) {
      loadData();
    }
  }, [id]);

  // 当选择新小节时，设置视频播放位置
  useEffect(() => {
    if (videoRef.current && selectedSection) {
      const progress = progressMap[selectedSection.id];
      if (progress && progress.lastPosition > 0 && progress.status !== 2) {
        videoRef.current.currentTime = progress.lastPosition;
      }
    }
  }, [selectedSection, progressMap]);

  useEffect(() => {
    progressTimerRef.current = window.setInterval(() => {
      if (videoRef.current && isPlaying && selectedSection) {
        const current = videoRef.current.currentTime;
        setCurrentTime(current);
        
        const progress = progressMap[selectedSection.id];
        if (!progress || progress.status !== 2) {
          learningApi.saveProgress({
            sectionId: selectedSection.id,
            position: Math.floor(current),
            duration: 10
          }).catch(error => {
            console.error('自动保存进度失败:', error);
          });
        }
      }
    }, 10000);

    return () => {
      if (progressTimerRef.current) {
        clearInterval(progressTimerRef.current);
      }
    };
  }, [isPlaying, selectedSection, progressMap]);

  useEffect(() => {
    const handleBeforeUnload = () => {
      if (videoRef.current && selectedSection) {
        const progress = progressMap[selectedSection.id];
        if (!progress || progress.status !== 2) {
          const data = {
            sectionId: selectedSection.id,
            position: Math.floor(videoRef.current.currentTime),
            duration: 1
          };
          try {
            fetch('http://localhost:8080/api/learning/progress', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify(data),
              keepalive: true
            });
          } catch (e) {
            console.error('页面卸载时保存进度失败:', e);
          }
        }
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [selectedSection, progressMap]);

  const handleSectionSelect = useCallback(async (section: any) => {
    try {
      if (videoRef.current && selectedSection) {
        const progress = progressMap[selectedSection.id];
        
        if (!progress || progress.status !== 2) {
          videoRef.current.pause();
          await learningApi.saveProgress({
            sectionId: selectedSection.id,
            position: Math.floor(videoRef.current.currentTime),
            duration: 1
          });
        }
      }
    } catch (error) {
      console.error('保存进度失败:', error);
    }
    
    setIsPlaying(false);
    setSelectedSection(section);
    
    // 刷新进度数据
    await refreshProgress();
  }, [selectedSection, id, progressMap]);

  const getAllSections = () => {
    return chapters.flatMap(chapter => chapter.sections || []);
  };

  const getCurrentSectionIndex = () => {
    const sections = getAllSections();
    if (!selectedSection) return -1;
    return sections.findIndex(s => s.id === selectedSection.id);
  };

  const handlePrevSection = () => {
    const sections = getAllSections();
    const currentIndex = getCurrentSectionIndex();
    if (currentIndex > 0) {
      handleSectionSelect(sections[currentIndex - 1]);
    }
  };

  const handleNextSection = () => {
    const sections = getAllSections();
    const currentIndex = getCurrentSectionIndex();
    if (currentIndex < sections.length - 1) {
      handleSectionSelect(sections[currentIndex + 1]);
    }
  };

  const handleVideoPlay = () => {
    setIsPlaying(true);
  };

  const handleVideoPause = () => {
    setIsPlaying(false);
    // 暂停时也保存进度
    if (videoRef.current && selectedSection) {
      const progress = progressMap[selectedSection.id];
      if (!progress || progress.status !== 2) {
        learningApi.saveProgress({
          sectionId: selectedSection.id,
          position: Math.floor(videoRef.current.currentTime),
          duration: 1
        }).catch(error => {
          console.error('暂停时保存进度失败:', error);
        });
      }
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
    }
  };

  const handleDurationChange = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
    }
  };

  const handleVideoEnded = async () => {
    setIsPlaying(false);
    
    try {
      if (videoRef.current && selectedSection) {
        message.info('正在保存学习进度...');
        
        // 先在本地立即更新状态（乐观更新）
        const sectionId = selectedSection.id;
        const updatedProgress = {
          ...progressMap[sectionId],
          status: 2,
          progressPercent: 100
        };
        
        setProgressMap(prev => ({
          ...prev,
          [sectionId]: updatedProgress
        }));
        
        // 同时也更新整体课程进度
        if (courseProgress) {
          const completedSections = (courseProgress.completedSections || 0) + 1;
          const totalSections = courseProgress.totalSections || 0;
          const progressPercent = totalSections > 0 ? Math.floor((completedSections / totalSections) * 100) : 0;
          
          setCourseProgress(prev => ({
            ...prev,
            completedSections,
            progressPercent,
            sections: prev.sections?.map((s: any) => 
              s.sectionId === sectionId ? { ...s, status: 2, progressPercent: 100 } : s
            )
          }));
        }
        
        // 强制刷新一次UI
        setRefreshKey(prev => prev + 1);
        
        // 调用后端API
        await learningApi.completeProgress({
          sectionId: selectedSection.id
        });
        
        message.success('视频学习完成！进度已更新为100%');
        
        // 不再调用 refreshProgress()，避免覆盖前端更新
      }
    } catch (error) {
      console.error('保存完成进度失败:', error);
      message.error('保存进度失败，请重试');
    }
  };

  const getSectionProgress = (sectionId: number) => {
    return progressMap[sectionId];
  };

  const getMenuItems = () => {
    let sectionIndex = 0;
    return chapters.map((chapter) => {
      const chapterProgress = chapter.sections?.map((s: any) => getSectionProgress(s.id));
      const completedCount = chapterProgress?.filter((p: any) => p?.status === 2).length || 0;
      const totalCount = chapter.sections?.length || 0;
      
      return {
        key: `chapter-${chapter.id}`,
        label: (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
            <span>{chapter.title}</span>
            <span style={{ fontSize: '12px', color: '#999' }}>
              {completedCount}/{totalCount}
            </span>
          </div>
        ),
        icon: <BookOutlined />,
        children: chapter.sections?.map((section: any) => {
          const progress = getSectionProgress(section.id);
          const isCompleted = progress?.status === 2;
          const isInProgress = progress?.status === 1;
          const isSelected = selectedSection?.id === section.id;
          
          let sectionIcon;
          if (isCompleted) {
            // 已完成的小节永远显示绿色勾选，即使正在选中
            sectionIcon = <CheckCircleOutlined style={{ color: '#52c41a' }} />;
          } else if (isInProgress) {
            sectionIcon = <ClockCircleOutlined style={{ color: '#1890ff' }} />;
          } else {
            sectionIcon = <PlayCircleOutlined style={{ color: '#999' }} />;
          }
          
          // 如果未完成且当前选中，则高亮
          if (isSelected && !isCompleted) {
            sectionIcon = <PlayCircleOutlined style={{ color: '#1890ff' }} />;
          }
          
          return {
            key: `section-${section.id}-${refreshKey}`,
            label: (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                <span style={{ 
                  fontWeight: selectedSection?.id === section.id ? 600 : 400,
                  color: selectedSection?.id === section.id ? '#1890ff' : '#333'
                }}>{section.title}</span>
                <span>
                  {isCompleted ? (
                    <Tooltip title="已完成学习"><CheckCircleOutlined style={{ color: '#52c41a' }} /></Tooltip>
                  ) : isInProgress ? (
                    <Tooltip title="学习中（已开始但未完成）"><ClockCircleOutlined style={{ color: '#1890ff' }} /></Tooltip>
                  ) : null}
                </span>
              </div>
            ),
            // 移除左侧 icon，只保留右侧的图标
            icon: null,
            onClick: () => handleSectionSelect(section)
          };
        })
      };
    });
  };

  const renderPlayer = () => {
    if (!selectedSection) {
      return (
        <div style={{ 
          height: 480, 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          background: '#f5f5f5',
          borderRadius: 8
        }}>
          <div style={{ textAlign: 'center', color: '#999' }}>
            <PlayCircleOutlined style={{ fontSize: 64, marginBottom: 16 }} />
            <p>请选择左侧章节开始学习</p>
          </div>
        </div>
      );
    }

    const progress = getSectionProgress(selectedSection.id);
    const hasVideo = selectedSection.resourceUrl && selectedSection.resourceType === 'video';

    return (
      <div>
        <div style={{ 
          height: 400, 
          background: '#000',
          borderRadius: 8,
          overflow: 'hidden'
        }}>
          {hasVideo ? (
            <video
              key={`video-${selectedSection.id}-${refreshKey}`}
              ref={videoRef}
              style={{ width: '100%', height: '100%', objectFit: 'contain' }}
              onPlay={handleVideoPlay}
              onPause={handleVideoPause}
              onTimeUpdate={handleTimeUpdate}
              onLoadedMetadata={handleDurationChange}
              onEnded={handleVideoEnded}
              controls
            >
              <source src={selectedSection.resourceUrl} type="video/mp4" />
              您的浏览器不支持视频播放
            </video>
          ) : (
            <div style={{ 
              height: '100%', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              background: '#1a1a1a'
            }}>
              <div style={{ textAlign: 'center', color: '#666' }}>
                <BookOutlined style={{ fontSize: 64, marginBottom: 16 }} />
                <p>{selectedSection.title}</p>
                <p style={{ fontSize: 12 }}>文档资源</p>
              </div>
            </div>
          )}
        </div>

        {progress && progress.progressPercent !== undefined && (
          <div style={{ marginTop: 16, marginBottom: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={{ color: '#666', fontSize: 12 }}>学习进度</span>
              <span style={{ 
                color: progress.status === 2 ? '#52c41a' : '#1890ff', 
                fontSize: 12,
                fontWeight: progress.status === 2 ? 600 : 400
              }}>
                {progress.progressPercent}%
                {progress.status === 2 && ' ✓ 已完成'}
              </span>
            </div>
            <Progress 
              percent={progress.progressPercent} 
              size="default" 
              strokeColor={progress.status === 2 ? '#52c41a' : '#1890ff'} 
            />
          </div>
        )}
      </div>
    );
  };

  const sections = getAllSections();
  const currentIndex = getCurrentSectionIndex();

  return (
    <Spin spinning={loading}>
      <Layout style={{ height: 'calc(100vh - 200px)' }}>
        <Sider width={320} theme="light" style={{ borderRight: '1px solid #f0f0f0' }}>
          <div style={{ padding: 16 }}>
            <div style={{ marginBottom: 16, padding: 12, background: '#e6f7ff', borderRadius: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span style={{ fontSize: 14, fontWeight: 'bold', color: '#1890ff' }}>课程学习进度</span>
                <Tag color="blue">{courseProgress?.progressPercent || 0}%</Tag>
              </div>
              <Progress 
                percent={courseProgress?.progressPercent || 0} 
                size="default" 
                strokeColor="#1890ff" 
                style={{ marginBottom: 8 }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#666' }}>
                <span>已完成 {courseProgress?.completedSections || 0} 节</span>
                <span>共 {courseProgress?.totalSections || 0} 节</span>
              </div>
            </div>
            
            <Menu
              key={`menu-${refreshKey}`}
              mode="inline"
              style={{ height: 'calc(100% - 100px)', borderRight: 0, overflowY: 'auto' }}
              items={getMenuItems()}
              defaultOpenKeys={chapters.map(c => `chapter-${c.id}`)}
              selectedKeys={selectedSection ? [`section-${selectedSection.id}`] : []}
            />
          </div>
        </Sider>
        
        <Content style={{ padding: 16 }}>
          {selectedSection ? (
            <Card title={selectedSection.title}>
              {renderPlayer()}
              
              <div style={{ marginTop: 16 }}>
                <p style={{ color: '#666', marginBottom: 16 }}>
                  {selectedSection.description || '暂无描述'}
                </p>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Space>
                    <Button
                      type="primary"
                      icon={<LeftOutlined />}
                      onClick={handlePrevSection}
                      disabled={currentIndex <= 0}
                    >
                      上一节
                    </Button>
                    <Button
                      type="primary"
                      icon={<RightOutlined />}
                      onClick={handleNextSection}
                      disabled={currentIndex >= sections.length - 1}
                    >
                      下一节
                    </Button>
                  </Space>
                  
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 14, color: '#666' }}>
                    <span>课时: {selectedSection.duration || 45} 分钟</span>
                    <span>章节: {currentIndex + 1} / {sections.length}</span>
                  </div>
                </div>
              </div>
            </Card>
          ) : (
            <Card>
              <div style={{ 
                height: 400, 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                background: '#f5f5f5',
                borderRadius: 8
              }}>
                <div style={{ textAlign: 'center', color: '#999' }}>
                  <PlayCircleOutlined style={{ fontSize: 64, marginBottom: 16 }} />
                  <p>请选择左侧章节开始学习</p>
                </div>
              </div>
            </Card>
          )}
        </Content>
      </Layout>
    </Spin>
  );
}
