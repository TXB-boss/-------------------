import React, { useState, useEffect } from 'react';
import { 
    List, 
    Card, 
    Button, 
    Input, 
    Select, 
    Tag, 
    Space, 
    Modal, 
    message, 
    Empty, 
    Spin, 
    Pagination, 
    Tooltip,
    Radio
} from 'antd';
import { 
    PlusOutlined, 
    SearchOutlined, 
    EditOutlined, 
    DeleteOutlined, 
    StarOutlined, 
    StarFilled, 
    PushpinOutlined,
    PushpinFilled,
    ShareAltOutlined 
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { noteApi, courseApi } from '../../api';

const { Search } = Input;
const { Option } = Select;

const MyNotes: React.FC = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [notes, setNotes] = useState<any[]>([]);
    const [tags, setTags] = useState<any[]>([]);
    const [courses, setCourses] = useState<any[]>([]);
    const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });
    const [filters, setFilters] = useState({ keyword: '', courseId: undefined as number | undefined, tagId: undefined as number | undefined, isFavorite: false });
    const [deleteModalVisible, setDeleteModalVisible] = useState(false);
    const [noteToDelete, setNoteToDelete] = useState<number | null>(null);

    useEffect(() => {
        loadNotes();
        loadTags();
        loadCourses();
    }, [pagination.current, pagination.pageSize, filters]);

    const loadNotes = async () => {
        setLoading(true);
        try {
            const res = await noteApi.getMyNotes({
                page: pagination.current,
                size: pagination.pageSize,
                ...filters
            });
            console.log('API返回数据:', res);
            if (res.code === 200) {
                console.log('笔记列表:', res.data.records);
                if (res.data.records && res.data.records.length > 0) {
                    console.log('第一条笔记的tags:', res.data.records[0].tags);
                }
                setNotes(res.data.records || []);
                setPagination(prev => ({ ...prev, total: res.data.total || 0 }));
            }
        } catch (error) {
            message.error('加载笔记失败');
        } finally {
            setLoading(false);
        }
    };

    const loadTags = async () => {
        try {
            const res = await noteApi.getMyTags();
            if (res.code === 200) {
                setTags(res.data || []);
            }
        } catch (error) {
            console.error('加载标签失败');
        }
    };

    const loadCourses = async () => {
        try {
            const res = await courseApi.getMyCourses({ page: 1, size: 100 });
            if (res.code === 200) {
                setCourses(res.data.records || []);
            }
        } catch (error) {
            console.error('加载课程失败');
        }
    };

    const handleSearch = (value: string) => {
        setFilters(prev => ({ ...prev, keyword: value }));
        setPagination(prev => ({ ...prev, current: 1 }));
    };

    const handleCourseChange = (value: number | undefined) => {
        setFilters(prev => ({ ...prev, courseId: value }));
        setPagination(prev => ({ ...prev, current: 1 }));
    };

    const handleTagChange = (value: number | undefined) => {
        setFilters(prev => ({ ...prev, tagId: value }));
        setPagination(prev => ({ ...prev, current: 1 }));
    };

    const handleToggleFavorite = async (id: number, isFavorite: boolean) => {
        try {
            const res = await noteApi.toggleFavorite(id, isFavorite);
            if (res.code === 200) {
                message.success(isFavorite ? '已收藏' : '取消收藏');
                loadNotes();
            } else {
                message.error(res.message);
            }
        } catch (error) {
            message.error('操作失败');
        }
    };

    const handleToggleTop = async (id: number, isTop: boolean) => {
        try {
            const res = await noteApi.toggleTop(id, isTop);
            if (res.code === 200) {
                message.success(isTop ? '已置顶' : '取消置顶');
                loadNotes();
            } else {
                message.error(res.message);
            }
        } catch (error) {
            message.error('操作失败');
        }
    };

    const handleDelete = (id: number) => {
        setNoteToDelete(id);
        setDeleteModalVisible(true);
    };

    const confirmDelete = async () => {
        if (!noteToDelete) return;
        try {
            const res = await noteApi.deleteNote(noteToDelete);
            if (res.code === 200) {
                message.success('删除成功');
                setDeleteModalVisible(false);
                setNoteToDelete(null);
                loadNotes();
            } else {
                message.error(res.message);
            }
        } catch (error) {
            message.error('删除失败');
        }
    };

    const handlePageChange = (page: number, pageSize: number) => {
        setPagination(prev => ({ ...prev, current: page, pageSize }));
    };

    const handleShare = async (id: number, isPublic: boolean) => {
        try {
            const res = await noteApi.shareNote(id, isPublic);
            if (res.code === 200) {
                message.success(isPublic ? '分享成功' : '取消分享成功');
                if (isPublic && res.data?.shareToken) {
                    const shareUrl = `${window.location.origin}/notes/shared/${res.data.shareToken}`;
                    Modal.success({
                        title: '分享成功',
                        content: (
                            <div>
                                <p>复制以下链接分享给他人：</p>
                                <Input 
                                    value={shareUrl} 
                                    readOnly 
                                    onClick={(e) => e.currentTarget.select()}
                                    suffix={<Button size="small" onClick={() => navigator.clipboard.writeText(shareUrl).then(() => message.success('已复制'))}>复制</Button>}
                                />
                            </div>
                        )
                    });
                }
                loadNotes();
            } else {
                message.error(res.message);
            }
        } catch (error) {
            message.error('操作失败');
        }
    };

    const stripHtml = (html: string) => {
        const tmp = document.createElement('div');
        tmp.innerHTML = html;
        return tmp.textContent || tmp.innerText || '';
    };

    return (
        <div style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto' }}>
            <div style={{ marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h1>我的笔记</h1>
                <Button type="primary" icon={<PlusOutlined />} onClick={() => navigate('/notes/new')}>
                    新建笔记
                </Button>
            </div>

            <Card style={{ marginBottom: '24px' }}>
                <Space wrap style={{ width: '100%' }} direction="vertical">
                    <Space wrap>
                        <Search
                        placeholder="搜索笔记"
                        allowClear
                        enterButton={<SearchOutlined />}
                        style={{ width: 300 }}
                        onSearch={handleSearch}
                        />
                        <Select
                            placeholder="选择课程"
                            allowClear
                            style={{ width: 200 }}
                            onChange={handleCourseChange}
                        >
                            {courses.map((course: any) => (
                                <Option key={course.id} value={course.id}>{course.name}</Option>
                            ))}
                        </Select>
                        <Select
                            placeholder="选择标签"
                            allowClear
                            style={{ width: 200 }}
                            onChange={handleTagChange}
                        >
                            {tags.map((tag: any) => (
                                <Option key={tag.id} value={tag.id}>
                                    <Tag color={tag.color}>{tag.name}</Tag>
                                </Option>
                            ))}
                        </Select>
                    </Space>
                    <Radio.Group 
                        value={filters.isFavorite} 
                        onChange={(e) => setFilters(prev => ({ ...prev, isFavorite: e.target.value }))}
                    >
                        <Radio value={false}>全部</Radio>
                        <Radio value={true}>仅收藏</Radio>
                    </Radio.Group>
                </Space>
            </Card>

            <Spin spinning={loading}>
                {notes.length === 0 ? (
                    <Card>
                        <Empty description="暂无笔记" />
                    </Card>
                ) : (
                    <>
                        <List
                            grid={{ gutter: 16, column: 1, md: 2 }}
                            dataSource={notes}
                            renderItem={(note) => {
                                console.log('渲染笔记:', note);
                                console.log('笔记标题:', note.title);
                                return (
                                    <List.Item>
                                        <Card
                                            hoverable
                                            onClick={() => navigate(`/notes/${note.id}`)}
                                            actions={[
                                                <Tooltip title={!!note.isFavorite ? "取消收藏" : "收藏"}>
                                                    <Button 
                                                        type="text" 
                                                        icon={!!note.isFavorite ? <StarFilled style={{ color: '#faad14' }} /> : <StarOutlined />}
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleToggleFavorite(note.id, !note.isFavorite);
                                                        }}
                                                    />
                                                </Tooltip>,
                                                <Tooltip title={!!note.isTop ? "取消置顶" : "置顶"}>
                                                    <Button 
                                                        type="text" 
                                                        icon={!!note.isTop ? <PushpinFilled style={{ color: '#1890ff' }} /> : <PushpinOutlined />}
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleToggleTop(note.id, !note.isTop);
                                                        }}
                                                    />
                                                </Tooltip>,
                                                <Tooltip title="编辑">
                                                    <Button 
                                                        type="text" 
                                                        icon={<EditOutlined />}
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            navigate(`/notes/edit/${note.id}`);
                                                        }}
                                                    />
                                                </Tooltip>,
                                                <Tooltip title={!!note.isPublic ? "取消分享" : "分享"}>
                                                    <Button 
                                                        type="text" 
                                                        icon={<ShareAltOutlined style={{ color: !!note.isPublic ? '#1890ff' : undefined }} />}
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleShare(note.id, !note.isPublic);
                                                        }}
                                                    />
                                                </Tooltip>,
                                                <Tooltip title="删除">
                                                    <Button 
                                                        type="text" 
                                                        danger 
                                                        icon={<DeleteOutlined />}
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleDelete(note.id);
                                                        }}
                                                    />
                                                </Tooltip>
                                            ]}
                                        >
                                            <Card.Meta
                                                title={
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                        {!!note.isTop && <Tag color="blue">置顶</Tag>}
                                                        {!!note.isPublic && <Tag color="green">已分享</Tag>}
                                                        {!!note.isFavorite && <Tag color="orange">收藏</Tag>}
                                                        <span>{note.title}</span>
                                                    </div>
                                                }
                                                description={
                                                    <div>
                                                        {note.courseName && <Tag color="cyan">{note.courseName}</Tag>}
                                                        {note.tags?.map((tag: any, index: number) => {
                                                            console.log(`笔记 ${note.id} 的标签 ${index}:`, tag);
                                                            return <Tag key={tag.id || index} color={tag.color}>{tag.name}</Tag>;
                                                        })}
                                                        <div style={{ marginTop: '8px', color: '#666' }}>
                                                            {stripHtml(note.content?.substring(0, 100) || '')}...
                                                        </div>
                                                        <div style={{ marginTop: '8px', fontSize: '12px', color: '#999' }}>
                                                            浏览: {note.viewCount} | 点赞: {note.likeCount} | 创建时间: {new Date(note.createTime).toLocaleString()}
                                                        </div>
                                                    </div>
                                                }
                                            />
                                        </Card>
                                    </List.Item>
                                );
                            }}
                        />
                        <div style={{ textAlign: 'center', marginTop: '24px' }}>
                            <Pagination
                                current={pagination.current}
                                pageSize={pagination.pageSize}
                                total={pagination.total}
                                onChange={handlePageChange}
                                showSizeChanger
                                showQuickJumper
                                showTotal={(total) => `共 ${total} 条`}
                            />
                        </div>
                    </>
                )}
            </Spin>

            <Modal
                title="确认删除"
                open={deleteModalVisible}
                onOk={confirmDelete}
                onCancel={() => setDeleteModalVisible(false)}
                okText="确认"
                cancelText="取消"
            >
                <p>确定要删除这条笔记吗？</p>
            </Modal>
        </div>
    );
};

export default MyNotes;
