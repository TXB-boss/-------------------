import React, { useState, useEffect } from 'react';
import { 
    Card, 
    Button, 
    Form, 
    Input, 
    Select, 
    message, 
    Spin, 
    Space,
    Tag,
    Modal,
    Popconfirm,
    Typography
} from 'antd';
import { 
    SaveOutlined, 
    ArrowLeftOutlined,
    PlusOutlined,
    DeleteOutlined,
    CheckOutlined
} from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import { noteApi, courseApi } from '../../api';

const { TextArea } = Input;
const { Option } = Select;
const { Text } = Typography;

const NoteEdit: React.FC = () => {
    const navigate = useNavigate();
    const { id } = useParams<{ id?: string }>();
    const isEdit = !!id;
    
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [form] = Form.useForm();
    const [tags, setTags] = useState<any[]>([]);
    const [courses, setCourses] = useState<any[]>([]);
    const [selectedTags, setSelectedTags] = useState<number[]>([]);
    const [newTagModalVisible, setNewTagModalVisible] = useState(false);
    const [newTagForm] = Form.useForm();

    useEffect(() => {
        loadTags();
        loadCourses();
        if (isEdit && id) {
            loadNote(parseInt(id));
        }
    }, [id]);

    const loadNote = async (noteId: number) => {
        setLoading(true);
        try {
            const res = await noteApi.getNoteDetail(noteId);
            if (res.code === 200) {
                const note = res.data;
                form.setFieldsValue({
                    title: note.title,
                    content: note.content,
                    courseId: note.courseId
                });
                setSelectedTags(note.tags?.map((t: any) => t.id) || []);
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

    const handleSave = async (values: any) => {
        setSaving(true);
        try {
            // 使用函数式获取最新的 selectedTags
            const currentSelectedTags = [...selectedTags];
            const data = {
                ...values,
                tagIds: currentSelectedTags
            };
            console.log('保存笔记数据:', data);
            console.log('当前选中的标签:', currentSelectedTags);
            
            let res;
            if (isEdit && id) {
                res = await noteApi.updateNote(parseInt(id), data);
            } else {
                res = await noteApi.createNote(data);
            }
            console.log('保存笔记返回:', res);
            
            if (res.code === 200) {
                message.success(isEdit ? '更新成功' : '创建成功');
                navigate('/notes');
            } else {
                message.error(res.message);
            }
        } catch (error) {
            message.error('保存失败');
        } finally {
            setSaving(false);
        }
    };

    const handleCreateTag = async () => {
        try {
            const values = await newTagForm.validateFields();
            const res = await noteApi.createTag(values);
            if (res.code === 200) {
                message.success('创建标签成功');
                setNewTagModalVisible(false);
                newTagForm.resetFields();
                loadTags();
            } else {
                message.error(res.message);
            }
        } catch (error) {
            message.error('创建标签失败');
        }
    };

    const handleDeleteTag = async (tagId: number) => {
        console.log('删除标签ID:', tagId);
        try {
            const res = await noteApi.deleteTag(tagId);
            if (res.code === 200) {
                message.success('删除标签成功');
                // 从已选择标签中移除
                setSelectedTags(prev => {
                    const newTags = prev.filter(t => t !== tagId);
                    console.log('更新后的已选标签:', newTags);
                    return newTags;
                });
                // 重新加载标签列表
                await loadTags();
                console.log('标签列表已重新加载');
            } else {
                message.error(res.message);
            }
        } catch (error) {
            console.error('删除标签失败:', error);
            message.error('删除标签失败');
        }
    };

    const tagColors = ['#1890ff', '#52c41a', '#faad14', '#f5222d', '#722ed1', '#13c2c2'];

    return (
        <div style={{ padding: '24px', maxWidth: '900px', margin: '0 auto' }}>
            <div style={{ marginBottom: '24px' }}>
                <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/notes')}>
                    返回
                </Button>
            </div>

            <Spin spinning={loading}>
                <Card title={isEdit ? '编辑笔记' : '新建笔记'}>
                    <Form
                        form={form}
                        layout="vertical"
                        onFinish={handleSave}
                    >
                        <Form.Item
                            name="title"
                            label="标题"
                            rules={[{ required: true, message: '请输入标题' }]}
                        >
                            <Input placeholder="请输入笔记标题" />
                        </Form.Item>

                        <Form.Item
                            name="courseId"
                            label="关联课程"
                        >
                            <Select placeholder="选择课程" allowClear>
                                {courses.map((course: any) => (
                                    <Option key={course.id} value={course.id}>{course.name}</Option>
                                ))}
                            </Select>
                        </Form.Item>

                        <Form.Item label="选择标签（点击标签选择/取消，点击垃圾桶删除标签）">
                            <div style={{ marginBottom: '8px' }}>
                                <Text type="secondary" style={{ fontSize: '12px' }}>
                                    提示：点击标签来选择/取消，点击垃圾桶图标删除整个标签
                                </Text>
                            </div>
                            <Space wrap size="middle">
                                {tags.map((tag: any) => (
                                    <div key={tag.id} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                        <Tag.CheckableTag
                                            checked={selectedTags.includes(tag.id)}
                                            onChange={(checked) => {
                                                console.log('标签选择变化:', tag.name, checked);
                                                const newSelectedTags = checked 
                                                    ? [...selectedTags, tag.id] 
                                                    : selectedTags.filter(t => t !== tag.id);
                                                setSelectedTags(newSelectedTags);
                                                console.log('更新后的已选标签:', newSelectedTags);
                                            }}
                                            style={{ 
                                                backgroundColor: selectedTags.includes(tag.id) 
                                                    ? tag.color 
                                                    : tag.color + '20',
                                                borderColor: tag.color,
                                                color: selectedTags.includes(tag.id) 
                                                    ? '#fff' 
                                                    : tag.color,
                                                cursor: 'pointer',
                                                padding: '6px 16px',
                                                borderRadius: '6px',
                                                border: '2px solid ' + tag.color,
                                                margin: 0,
                                                fontWeight: selectedTags.includes(tag.id) ? 'bold' : 'normal',
                                                userSelect: 'none'
                                            }}
                                        >
                                            {selectedTags.includes(tag.id) && <CheckOutlined style={{ marginRight: '4px' }} />}
                                            {tag.name}
                                        </Tag.CheckableTag>
                                        <Popconfirm
                                            title="确定要删除这个标签吗？"
                                            description="这会从系统中删除该标签，已关联的笔记将不再显示此标签"
                                            onConfirm={() => handleDeleteTag(tag.id)}
                                            okText="确定删除"
                                            cancelText="取消"
                                        >
                                            <Button 
                                                type="text" 
                                                danger
                                                size="small"
                                                icon={<DeleteOutlined />}
                                                style={{ padding: '0 4px' }}
                                            />
                                        </Popconfirm>
                                    </div>
                                ))}
                                {tags.length === 0 && (
                                    <Text type="secondary" style={{ padding: '4px 0' }}>暂无标签，请点击下方按钮创建</Text>
                                )}
                            </Space>
                            <div style={{ marginTop: '16px' }}>
                                <Button 
                                    type="dashed"
                                    icon={<PlusOutlined />} 
                                    onClick={() => setNewTagModalVisible(true)}
                                >
                                    新建标签
                                </Button>
                            </div>
                        </Form.Item>

                        <Form.Item
                            name="content"
                            label="内容"
                            rules={[{ required: true, message: '请输入内容' }]}
                        >
                            <TextArea 
                                rows={15} 
                                placeholder="支持 Markdown 格式" 
                            />
                        </Form.Item>

                        <Form.Item>
                            <Space>
                                <Button 
                                    type="primary" 
                                    htmlType="submit" 
                                    icon={<SaveOutlined />}
                                    loading={saving}
                                >
                                    保存
                                </Button>
                                <Button onClick={() => navigate('/notes')}>
                                    取消
                                </Button>
                            </Space>
                        </Form.Item>
                    </Form>
                </Card>
            </Spin>

            <Modal
                title="新建标签"
                open={newTagModalVisible}
                onOk={handleCreateTag}
                onCancel={() => setNewTagModalVisible(false)}
                okText="创建"
                cancelText="取消"
            >
                <Form form={newTagForm} layout="vertical">
                    <Form.Item
                        name="name"
                        label="标签名称"
                        rules={[{ required: true, message: '请输入标签名称' }]}
                    >
                        <Input placeholder="请输入标签名称" />
                    </Form.Item>
                    <Form.Item
                        name="color"
                        label="标签颜色"
                        initialValue="#1890ff"
                    >
                        <Select>
                            {tagColors.map(color => (
                                <Option key={color} value={color}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <div style={{ width: 20, height: 20, backgroundColor: color, borderRadius: 4 }}></div>
                                        {color}
                                    </div>
                                </Option>
                            ))}
                        </Select>
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};

export default NoteEdit;
