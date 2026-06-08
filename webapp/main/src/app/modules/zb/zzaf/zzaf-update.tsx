import React, { useState, useEffect, useRef } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { Form, Input, InputNumber, DatePicker, Divider } from 'antd';
import { Row, Col } from 'reactstrap';
import { UpdateDialog, useTable, StateInput, Upload, DictionarySelecter, UploadField } from 'react-infosys';
import moment from 'moment';
import { tableConfig } from './zzaf';
import useZzaf from './zzaf-hooks';

const layout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};
export const ZzafUpdateDialog = (props: RouteComponentProps<any>) => {
  const [form] = Form.useForm();
  const [data, setData] = useState<any>({});
  const { reload } = useTable(tableConfig);
  const { get, update, onDialogClose, isNew } = useZzaf();
  const upload = useRef<any>();
  const uploadVideo = useRef<any>();

  useEffect(() => {
    if (isNew()) {
      setData({});
    } else {
      get().then(res => {
        setData(res.data.zzaf);
        form.resetFields();
      });
    }
  }, [form, get, isNew]);

  const saveMethod = async () => {
    try {
      if (!upload.current.isDone()) {
        return false;
      }
      const values = await form.validateFields();
      await update({
        zzaf: {
          ...data,
          ...values,
          file: upload.current.getData(),
        },
        fileVideo: uploadVideo.current.getData(),
      }).then(reload);
      return true;
    } catch (e) {
      return false;
    }
  };

  return (
    <UpdateDialog title="体育用品" onClose={onDialogClose} saveMethod={saveMethod}>
      <div>
        <Form form={form} {...layout} initialValues={data}>
          <Row xs={2}>
            <Col>
              <Form.Item label="标题" name="zzaf06" rules={[{ max: 255, message: '超出标题的字数:100!' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="联系方式" name="zzaf02" rules={[{ max: 100, message: '超出联系方式的字数:100!' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col xs={12}>
              <Form.Item
                labelCol={{ span: 3 }}
                wrapperCol={{ span: 21 }}
                label="淘宝链接"
                name="zzaf07"
                rules={[{ max: 100, message: '超出淘宝链接的字数:255!' }]}
              >
                <Input />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="图片" name="zzaf05" rules={[{ max: 100, message: '超出图片的字数:100!' }]}>
                <UploadField subPath="Upload/Picture/zzaf" listType="picture" accept="image/*" />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="相关介绍" name="zzaf03" rules={[{ max: 200, message: '超出相关介绍的字数:200!' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="详情介绍" name="zzaf04" rules={[]}>
                <Input />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </div>
      <Divider orientation="left" plain>
        视频集
      </Divider>
      <div>
        <Upload ref={uploadVideo} tableName="zzafVideo" tableId={data.zzaf01} showFileName />
      </div>
      <Divider orientation="left" plain>
        图片集
      </Divider>
      <div>
        <Upload ref={upload} tableName="zzafImage" tableId={data.zzaf01} showFileName />
      </div>
    </UpdateDialog>
  );
};

export default ZzafUpdateDialog;
