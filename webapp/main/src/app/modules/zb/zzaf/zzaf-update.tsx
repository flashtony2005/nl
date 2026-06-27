import React, { useState, useEffect, useRef } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { Form, Input, InputNumber, DatePicker, Divider, Button } from 'antd';
import { Row, Col } from 'reactstrap';
import { UpdateDialog, useTable, StateInput, Upload, DictionarySelecter, UploadField } from 'react-infosys';
import moment from 'moment';
import { tableConfig } from './zzaf';
import useZzaf from './zzaf-hooks';
import MdEditor from 'app/component/markdown-editor';
import { toast } from 'react-toastify';
import Material from 'app/component/material';
import HtmlEditor from 'app/component/html-editor';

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
  const material = useRef<any>();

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

  const onMaterial = () => {
    if (isNew()) toast.info('请先保存数据再上传素材');
    else material.current.show();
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
              <Form.Item label="封面图" name="zzaf05" rules={[{ max: 100, message: '超出封面图的字数:100!' }]}>
                <UploadField subPath="Upload/Picture/zzaf" listType="picture" accept="image/*" />
              </Form.Item>
            </Col>
            <Col xs={12}>
              <Form.Item
                labelCol={{ span: 3 }}
                wrapperCol={{ span: 21 }}
                label="相关介绍"
                name="zzaf03"
                rules={[{ max: 200, message: '超出相关介绍的字数:200!' }]}
              >
                <Input.TextArea rows={5} />
              </Form.Item>
            </Col>
            <Col style={{ marginLeft: '140px', marginBottom: '10px' }}>
              <Button type="primary" onClick={onMaterial}>
                素材
              </Button>
            </Col>
            <Col xs={12}>
              <Form.Item labelCol={{ span: 3 }} wrapperCol={{ span: 21 }} label="详情介绍" name="zzaf04" rules={[]}>
                <HtmlEditor style={{ minHeight: 500 }} id={props.match.params.id} tableName="zzaf" />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </div>
      <Divider orientation="left" plain>
        视频集（小程序详情顶部显示）
      </Divider>
      <div>
        <Upload ref={uploadVideo} tableName="zzafVideo" tableId={data.zzaf01} showFileName />
      </div>
      <Divider orientation="left" plain>
        图片集（小程序详情顶部显示）
      </Divider>
      <div>
        <Upload ref={upload} tableName="zzafImage" tableId={data.zzaf01} showFileName />
      </div>
      <Material ref={material} id={props.match.params.id} type="2" tableName="zzaf" />
    </UpdateDialog>
  );
};

export default ZzafUpdateDialog;
