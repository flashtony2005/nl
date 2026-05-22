import React, { useState, useEffect } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { Form, Input, InputNumber, DatePicker } from 'antd';
import { UpdateDialog, useTable, StateInput } from 'react-infosys';
import moment from 'moment';
import { tableConfig } from './application';
import useApplication from './application-hooks';

const layout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};

export const ApplicationUpdate = (props: RouteComponentProps<any>) => {
  const [form] = Form.useForm();
  const [data, setData] = useState<any>({});
  const { reload } = useTable(tableConfig);
  const { get, update, onDialogClose, isNew } = useApplication();

  useEffect(() => {
    if (isNew()) {
      setData({});
    } else {
      get().then(res => {
        setData(res.data);
        form.resetFields();
      });
    }
  }, [form, get, isNew]);

  const saveMethod = async () => {
    try {
      const values = await form.validateFields();
      await update({ ...data, ...values }).then(reload);
      return true;
    } catch (e) {
      return false;
    }
  };

  return (
    <UpdateDialog title="应用管理" onClose={onDialogClose} saveMethod={saveMethod}>
      <div>
        <Form form={form} {...layout} initialValues={data}>
          <Form.Item
            label="名称"
            name="name"
            rules={[
              { required: true, message: '请输入名称!' },
              { max: 50, message: '超出名称的字数:50!' },
            ]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            label="client id"
            name="clientId"
            rules={[
              { required: true, message: '请输入client id!' },
              { max: 50, message: '超出client id的字数:50!' },
            ]}
          >
            <Input />
          </Form.Item>
          <Form.Item label="client secret" name="clientSecret" rules={[{ max: 100, message: '超出client secret的字数:100!' }]}>
            <Input />
          </Form.Item>
          <Form.Item
            label="authorized grant types"
            name="grantTypes"
            rules={[
              { required: true, message: '请输入authorized grant types!' },
              { max: 500, message: '超出authorized grant types的字数:500!' },
            ]}
          >
            <Input />
          </Form.Item>
          <Form.Item label="scope" name="scope" rules={[{ max: 50, message: '超出scope的字数:50!' }]}>
            <Input />
          </Form.Item>
          <Form.Item label="access token validity seconds" name="accessTokenValiditySeconds" rules={[]}>
            <InputNumber style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item label="refresh token validity seconds" name="refreshTokenValiditySeconds" rules={[]}>
            <InputNumber style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item label="redirect uri" name="redirectUri" rules={[{ max: 500, message: '超出redirect uri的字数:500!' }]}>
            <Input />
          </Form.Item>
          <Form.Item label="authorities" name="authorities" rules={[{ max: 100, message: '超出authorities的字数:100!' }]}>
            <Input />
          </Form.Item>
          <Form.Item label="auto approve" name="autoApprove" rules={[]}>
            <StateInput />
          </Form.Item>
        </Form>
      </div>
    </UpdateDialog>
  );
};

export default ApplicationUpdate;
