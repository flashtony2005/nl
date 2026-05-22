import React, { forwardRef, useEffect, useImperativeHandle, useState } from 'react';
import axios from 'axios';
import { Modal, Upload, Button } from 'antd';

interface PicturesWallProps {
  onSelect: (item) => void;
  config: any;
}

export const PicturesWallDialog = forwardRef((props: PicturesWallProps, ref) => {
  const [visible, setVisible] = useState(false);

  const [fileList, setFileList] = useState([]);

  useEffect(() => {
    axios.get(`api/file/web/list/${props.config.tableName}/${props.config.id}/${props.config.type}`).then(({ data }) => {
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
    hide: () => setVisible(false),
  }));

  const itemRender = (originNode, file) => {
    return (
      <div onClick={() => props.onSelect(file)} style={{ cursor: 'pointer' }}>
        <img className="img-thumbnail" src={file.url} />
      </div>
    );
  };

  const handleCancel = () => {
    setVisible(false);
  };

  return (
    <Modal
      visible={visible}
      title="素材"
      onCancel={handleCancel}
      zIndex={1100}
      destroyOnClose
      footer={[
        <Button key="back" type="primary" onClick={handleCancel}>
          关闭
        </Button>,
      ]}
    >
      <Upload listType="picture-card" fileList={fileList} itemRender={itemRender}></Upload>
    </Modal>
  );
});

export default PicturesWallDialog;
