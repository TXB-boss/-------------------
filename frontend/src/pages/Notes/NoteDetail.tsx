import React, { useState, useEffect } from 'react';
import { 
    Card, 
    Button, 
    Tag, 
    message, 
    Spin, 
    Space, 
    Modal, 
    List, 
    Divider,
    Input
} from 'antd';
import { 
    ArrowLeftOutlined, 
    EditOutlined, 
    HistoryOutlined, 
    ShareAltOutlined, 
    CopyOutlined,
    StarOutlined,
    StarFilled
} from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import { noteApi } from '../../api';

const NoteDetail: React.FC = () => {
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();
    
    const [loading, setLoading] = useState(false);
    const [note, setNote] = useState<any>(null);
    const [historyModalVisible, setHistoryModalVisible] = useState(false);
    const [history, setHistory] = useState<any[]>([]);
    const [shareModalVisible, setShareModalVisible] = useState(false);

    useEffect(() => {
        if (id) {
            loadNote(parseInt(id));
        }
    }, [id]);

    const loadNote = async (noteId: number) => {
        setLoading(true);
        try {
            const res = await noteApi.getNoteDetail(noteId);
            if (res.code === 200) {
                console.log('笔记详情数据:', res.data);
                console.log('笔记标签:', res.data.tags);
                setNote(res.data);
            }
        } catch (error) {
            message.error('加载笔记失败');
        } finally {
            setLoading(false);
        }
    };

    const loadHistory = async () => {
        try {
            const res = await noteApi.getNoteHistory(parseInt(id!));
            if (res.code === 200) {
                setHistory(res.data || []);
                setHistoryModalVisible(true);
            }
        } catch (error) {
            message.error('加载历史版本失败');
        }
    };

    const handleRestore = async (historyId: number) => {
        try {
            const res = await noteApi.restoreNote(parseInt(id!), historyId);
            if (res.code === 200) {
                message.success('恢复成功');
                setHistoryModalVisible(false);
                loadNote(parseInt(id!));
            } else {
                message.error(res.message);
            }
        } catch (error) {
            message.error('恢复失败');
        }
    };

    const handleShare = async (isPublic: boolean) => {
        try {
            const res = await noteApi.shareNote(parseInt(id!), isPublic);
            if (res.code === 200) {
                message.success(isPublic ? '分享成功' : '取消分享成功');
                loadNote(parseInt(id!));
                if (isPublic) {
                    setShareModalVisible(true);
                }
            } else {
                message.error(res.message);
            }
        } catch (error) {
            message.error('操作失败');
        }
    };

    const handleToggleFavorite = async (isFavorite: boolean) => {
        try {
            const res = await noteApi.toggleFavorite(parseInt(id!), isFavorite);
            if (res.code === 200) {
                message.success(isFavorite ? '已收藏' : '取消收藏');
                loadNote(parseInt(id!));
            } else {
                message.error(res.message);
            }
        } catch (error) {
            message.error('操作失败');
        }
    };

    const copyShareLink = () => {
        if (note?.shareToken) {
            const link = `${window.location.origin}/notes/shared/${note.shareToken}`;
            navigator.clipboard.writeText(link).then(() => {
                message.success('链接已复制到剪贴板');
            });
        }
    };

    const renderMarkdown = (content: string) => {
        return (
            <div 
                dangerouslySetInnerHTML={{ __html: content }}
                style={{ lineHeight: '1.8' }}
            />
        );
    };

    return (
        <div style={{ padding: '24px', maxWidth: '900px', margin: '0 auto' }}>
            <div style={{ marginBottom: '24px' }}>
                <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/notes')}>
                    返回
                </Button>
            </div>

            <Spin spinning={loading}>
                {note && (
                    <Card
                        title={note.title}
                        extra={
                            <Space>
                                <Button 
                                    icon={!!note.isFavorite ? <StarFilled style={{ color: '#faad14' }} /> : <StarOutlined />} 
                                    onClick={() => handleToggleFavorite(!note.isFavorite)}
                                >
                                    {!!note.isFavorite ? '已收藏' : '收藏'}
                                </Button>
                                <Button 
                                    icon={<EditOutlined />} 
                                    onClick={() => navigate(`/notes/edit/${note.id}`)}
                                >
                                    编辑
                                </Button>
                                <Button 
                                    icon={<HistoryOutlined />} 
                                    onClick={loadHistory}
                                >
                                    历史版本
                                </Button>
                                <Button 
                                    icon={<ShareAltOutlined />} 
                                    onClick={() => handleShare(!note.isPublic)}
                                    type={!!note.isPublic ? 'primary' : 'default'}
                                >
                                    {!!note.isPublic ? '已分享' : '分享'}
                                </Button>
                            </Space>
                        }
                    >
                        <div style={{ marginBottom: '16px' }}>
                            {!!note.isTop && <Tag color="blue">置顶</Tag>}
                            {!!note.isPublic && <Tag color="green">已分享</Tag>}
                            {!!note.isFavorite && <Tag color="orange">收藏</Tag>}
                            {note.courseName && <Tag color="cyan">{note.courseName}</Tag>}
                            {note.tags?.map((tag: any, index: number) => {
                                console.log(`标签 ${index}:`, tag);
                                return <Tag key={tag.id || index} color={tag.color}>{tag.name}</Tag>;
                            })}
                        </div>

                        <Divider />

                        <div style={{ marginBottom: '16px', color: '#999', fontSize: '12px' }}>
                            创建时间: {new Date(note.createTime).toLocaleString()} | 
                            更新时间: {new Date(note.updateTime).toLocaleString()} | 
                            浏览: {note.viewCount} | 
                            点赞: {note.likeCount}
                        </div>

                        <div style={{ minHeight: '400px' }}>
                            {renderMarkdown(note.content)}
                        </div>
                    </Card>
                )}
            </Spin>

            <Modal
                title="历史版本"
                open={historyModalVisible}
                onCancel={() => setHistoryModalVisible(false)}
                footer={[
                    <Button key="close" onClick={() => setHistoryModalVisible(false)}>
                        关闭
                    </Button>
                ]}
                width={800}
            >
                {history.length === 0 ? (
                    <p style={{ textAlign: 'center', color: '#999', padding: '40px' }}>暂无历史版本</p>
                ) : (
                    <List
                        dataSource={history}
                        renderItem={(item) => (
                            <List.Item
                                actions={[
                                    <Button type="link" onClick={() => handleRestore(item.id)}>恢复此版本</Button>
                                ]}
                            >
                                <List.Item.Meta
                                    title={`版本 ${item.version}`}
                                    description={
                                        <div>
                                            <p>{item.title}</p>
                                            <p style={{ color: '#999', fontSize: '12px' }}>
                                                {new Date(item.createTime).toLocaleString()}
                                            </p>
                                        </div>
                                    }
                                />
                            </List.Item>
                        )}
                    />
                )}
            </Modal>

            <Modal
                title="分享笔记"
                open={shareModalVisible}
                onCancel={() => setShareModalVisible(false)}
                footer={[
                    <Button key="close" onClick={() => setShareModalVisible(false)}>
                        关闭
                    </Button>
                ]}
            >
                {note?.isPublic ? (
                    <div>
                        <p>笔记已设为公开，可以通过以下链接访问：</p>
                        <div style={{ 
                            display: 'flex', 
                            alignItems: 'center', 
                            gap: '8px', 
                            marginTop: '16px', 
                            padding: '8px', 
                            backgroundColor: '#f5f5f5',
                            borderRadius: '4px'
                        }}>
                            <Input 
                                value={`${window.location.origin}/notes/shared/${note.shareToken}`}
                                readOnly
                                onClick={(e) => e.currentTarget.select()}
                                suffix={<Button icon={<CopyOutlined />} onClick={copyShareLink}>复制</Button>}
                            />
                        </div>
                        <p style={{ marginTop: '16px', color: '#999' }}>
                            要取消分享，点击取消分享按钮
                        </p>
                        <Button danger onClick={() => handleShare(false)} style={{ marginTop: '8px' }}>
                            取消分享
                        </Button>
                    </div>
                ) : (
                    <p>笔记已设为私密，只有您可以访问</p>
                )}
            </Modal>
        </div>
    );
};

export default NoteDetail;
