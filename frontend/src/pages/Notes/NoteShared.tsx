import React, { useState, useEffect } from 'react';
import { 
  Card, 
  Button, 
  Tag, 
  Spin, 
  Result 
} from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import { noteApi } from '../../api';

const NoteShared: React.FC = () => {
  const navigate = useNavigate();
  const { token } = useParams<{ token: string }>();
  
  const [loading, setLoading] = useState(false);
  const [note, setNote] = useState<any>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (token) {
      loadNote(token);
    }
  }, [token]);

  const loadNote = async (shareToken: string) => {
    setLoading(true);
    try {
      const res = await noteApi.getSharedNote(shareToken);
      if (res.code === 200) {
        setNote(res.data);
      } else {
        setError(true);
      }
    } catch (error) {
      setError(true);
    } finally {
      setLoading(false);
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
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/')}>
          返回首页
        </Button>
      </div>

      <Spin spinning={loading}>
        {error ? (
          <Card>
            <Result
              status="404"
              title="笔记不存在"
              subTitle="该笔记链接无效或已被取消分享"
            />
          </Card>
        ) : note && (
          <Card title={note.title}>
            <div style={{ marginBottom: '16px' }}>
              <Tag color="blue">分享笔记</Tag>
            </div>

            <div style={{ marginBottom: '16px', color: '#999', fontSize: '12px' }}>
              浏览: {note.viewCount} | 
              创建时间: {new Date(note.createTime).toLocaleString()}
            </div>

            <div style={{ minHeight: '400px' }}>
              {renderMarkdown(note.content)}
            </div>
          </Card>
        )}
      </Spin>
    </div>
  );
};

export default NoteShared;
