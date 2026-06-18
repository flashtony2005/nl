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
  }, [visible]);

  useImperativeHandle(ref, () => ({
    show: () => setVisible(true),
    hide: () => setVisible(false),
  }));

  const itemRender = (originNode, file) => {
    return (
      <div onClick={() => props.onSelect(file)} style={{ cursor: 'pointer',height:'104px' }}>
        <img className="img-thumbnail" src={file.url} style={{width:'100%',height:'100%',padding:'8px',objectFit:'contain'}} />
      </div>
    );
  };

  const handleCancel = () => {
    setVisible(false);
  };

  const handlePreview = async file => {
    if (!file.url && !file.preview) {
      file.preview = await getBase64(file.originFileObj);
    }
    setPreviewImage(file.url || file.preview);
    setPreviewVisible(true);
    setPreviewTitle(file.name || file.url.substring(file.url.lastIndexOf('/') + 1));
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
      <Upload listType="picture-card" fileList={fileList} itemRender={itemRender} onPreview={handlePreview}></Upload>
    </Modal>
  );
});

export default PicturesWallDialog;
