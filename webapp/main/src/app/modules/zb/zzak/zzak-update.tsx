import React, { useState, useEffect, useRef } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { Form, Input, InputNumber, DatePicker, Divider, Button } from 'antd';
import { Row, Col } from 'reactstrap';
import { UpdateDialog, useTable, StateInput, Upload, DictionarySelecter, UploadField } from 'react-infosys';
import moment from 'moment';
import { tableConfig } from './zzak';
import useZzak from './zzak-hooks';
import MdEditor from 'app/component/markdown-editor';
import { toast } from 'react-toastify';
import Material from 'app/component/material';
import HtmlEditor from 'app/component/html-editor';
import axios from 'axios';

const layout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};
export const ZzakUpdateDialog = (props: RouteComponentProps<any>) => {
  const [form] = Form.useForm();
  const [data, setData] = useState<any>({});
  const { reload } = useTable(tableConfig);
  const { get, update, onDialogClose, isNew } = useZzak();
  const material = useRef<any>();

  useEffect(() => {
    if (isNew()) {
      axios.get(`zb/api/common/nextSort/zzak`, {}).then(res => {
        setData({
          zzak08: true,
          zzak09: (res && res.data) || 1,
        });
        form.resetFields();
      });
    } else {
      get().then(res => {
        setData(res.data.zzak);
        form.resetFields();
      });
    }
  }, [form, get, isNew]);

  const saveMethod = async () => {
    try {
      const values = await form.validateFields();
      await update({
        zzak: {
          ...data,
          ...values,
        },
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
            <Col xs={12}>
              <Form.Item
                labelCol={{ span: 3 }}
                wrapperCol={{ span: 21 }}
                label="标题"
                name="zzak06"
                rules={[{ max: 100, message: '超出标题的字数:255!' }]}
              >
                <Input />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="类型" name="zzak02" rules={[{ max: 50, message: '超出运动类型的字数:50!' }]}>
                <DictionarySelecter dictionary="jxlx" />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="视频号feed-token" name="zzak07" rules={[{ max: 100, message: '超出视频号feed-token的字数:100!' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="封面图" name="zzak05" rules={[{ max: 100, message: '超出封面图的字数:100!' }]}>
                <UploadField subPath="Upload/Picture/zzak" listType="picture" accept="image/*" />
              </Form.Item>
            </Col>
            <Col xs={12}>
              <Form.Item
                labelCol={{ span: 3 }}
                wrapperCol={{ span: 21 }}
                label="相关介绍"
                name="zzak03"
                rules={[{ max: 200, message: '超出相关介绍的字数:200!' }]}
              >
                <Input.TextArea rows={5} />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="排序" name="zzak09" rules={[]}>
                <InputNumber style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="状态" name="zzak08" rules={[]}>
                <StateInput />
              </Form.Item>
            </Col>
            <Col style={{ marginLeft: '140px', marginBottom: '10px' }}>
              <Button type="primary" onClick={onMaterial}>
                素材
              </Button>
            </Col>
            <Col xs={12}>
              <Form.Item labelCol={{ span: 3 }} wrapperCol={{ span: 21 }} label="详情介绍" name="zzak04" rules={[]}>
                <HtmlEditor style={{ minHeight: 500 }} id={props.match.params.id} tableName="zzak" />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </div>
      <Material ref={material} id={props.match.params.id} type="2" tableName="zzak" />
    </UpdateDialog>
  );
};

export default ZzakUpdateDialog;
