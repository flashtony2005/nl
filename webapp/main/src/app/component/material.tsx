import React, { useState, useEffect, useImperativeHandle, forwardRef } from 'react';
import { Modal } from 'antd';
import axios from 'axios';
import { PicturesWall } from './pictures-wall';

interface MaterialProps {
  id: string;
  type?: string;
  tableName?: string;
}

export const Material = forwardRef(({ id, type = '1', tableName }: MaterialProps, ref) => {
  const [visible, setVisible] = useState(false);

  const [fileList, setFileList] = useState([]);

  useEffect(() => {
    axios.get(`/api/file/web/list/${tableName}/${id}/${type}`).then(({ data }) => {
      setFileList(
        data.map(item => ({
          uid: item.id,
          name: item.fileName,
          status: 'done',
          url: `/api/file/download/${item.storeName}`,
          type: item.mimeType,
          response: item,
        }))
      );
    });
  }, []);

  useImperativeHandle(ref, () => ({
    show: () => setVisible(true),
  }));

  const handleCancel = () => {
    setVisible(false);
  };

  const handleOk = () => {
    setVisible(false);
  };

  return (
    <Modal visible={visible} title="素材" onOk={handleOk} onCancel={handleCancel} zIndex={1100}>
      <PicturesWall
        fileList={fileList}
        action="/api/file/upload/save"
        remove="/api/file/web"
        data={{ tableName, tableId: id, type }}
        {...(type === '1' ? { max: 1 } : {})}
      />
      {type === '1' ? <div style={{ color: 'red' }}>备注：文章标签为经典案例的图片建议尺寸为1920×795px。</div> : ''}
    </Modal>
  );
});

export default Material;
