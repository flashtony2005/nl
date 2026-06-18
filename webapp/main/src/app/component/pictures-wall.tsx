import React, { forwardRef, useImperativeHandle, useState, useMemo, useEffect } from 'react';
import { Upload, Modal } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { useAuth } from 'react-infosys';
import axios from 'axios';

function getBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = error => reject(error);
  });
}

/* function checkImageWH(file, width, height) {
  return new Promise<void>(function (resolve, reject) {
    const filereader = new FileReader();
    filereader.readAsDataURL(file);
    filereader.onload = e => {
      const image = new Image();
      image.src = filereader.result as string;
      image.onload = function () {
        if (width && image.width !== width) {
          Modal.error({
            title: '请上传宽为' + width + 'px的图片',
            zIndex:10000
          })
          reject();
        } else if (height && image.height !== height) {
          Modal.error({
            title: '请上传高为' + height + 'px的图片',
            zIndex:10000
          })
          reject();
        } else {
          resolve();
        }
      };
      image.onerror = reject;
    };
  });
}*/

interface PicturesWallProps {
  fileList?: any[];
  action: string;
  remove?: string;
  data?: any;
  max?: number;
  readOnly?: boolean;
}

export const PicturesWall = forwardRef((props: PicturesWallProps, ref) => {
  const [previewVisible, setPreviewVisible] = useState(false);
  const [previewImage, setPreviewImage] = useState('');
  const [previewTitle, setPreviewTitle] = useState('');
  const [fileList, setFileList] = useState([]);
  const { token } = useAuth();

  useEffect(() => {
    setFileList(props.fileList);
  }, [props.fileList]);

  useImperativeHandle(ref, () => ({
    fileList,
  }));

  const handleCancel = () => setPreviewVisible(false);

  const handlePreview = async file => {
    if (!file.url && !file.preview) {
      file.preview = await getBase64(file.originFileObj);
    }
    setPreviewImage(file.url || file.preview);
    setPreviewVisible(true);
    setPreviewTitle(file.name || file.url.substring(file.url.lastIndexOf('/') + 1));
  };

  const handleChange = e => setFileList(e.fileList);

  const handleRemove = async file => {
    if (props.readOnly) {
      return false;
    } else if (props.remove && file.response && file.response.id) {
      try {
        await axios.delete(`${props.remove}/${file.response.id}`);
        return true;
      } catch (e) {
        return false;
      }
    }
    return true;
  };

  const uploadButton = useMemo(() => {
    if (!props.readOnly && (!props.max || fileList.length < props.max)) {
      return (
        <div>
          <PlusOutlined />
          <div style={{ marginTop: 8 }}>上传</div>
        </div>
      );
    }
    return null;
  }, [props.max, fileList, props.readOnly]);

  /* const handleBeforeUpload = file => {
    return checkImageWH(file, 380, 200);
  }*/

  return (
    <>
      <Upload
        accept="image/*"
        action={props.action}
        data={props.data}
        headers={{ Authorization: `Bearer ${token}` }}
        listType="picture-card"
        fileList={fileList}
        onPreview={handlePreview}
        onChange={handleChange}
        onRemove={handleRemove}
        //  beforeUpload={handleBeforeUpload}
        multiple
      >
        {uploadButton}
      </Upload>
      <Modal visible={previewVisible} title={previewTitle} footer={null} onCancel={handleCancel} zIndex={1200}>
        <img alt={previewTitle} src={previewImage} className="img-fluid" />
      </Modal>
    </>
  );
});

export default PicturesWall;
