import React, { useState, useEffect } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { Form, Input, Switch } from 'antd';
import { UpdateDialog, useTable, StateInput } from 'react-infosys';
import moment from 'moment';
import { tableConfig } from './permission';
import usePermission from './permission-hooks';

const layout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};

export const PermissionUpdate = (props: RouteComponentProps<any>) => {
  const [form] = Form.useForm();
  const [data, setData] = useState<any>({});
  const { reload } = useTable(tableConfig);
  const { get, update, onDialogClose, isNew } = usePermission();

  useEffect(() => {
    if (isNew()) {
      setData({ state: true });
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
    <UpdateDialog title="权限设置" onClose={onDialogClose} saveMethod={saveMethod}>
      <div>
        <Form form={form} {...layout} initialValues={data}>
          <Form.Item
            label="权限名称"
            name="name"
            rules={[
              { required: true, message: '请输入权限名称!' },
              { max: 50, message: '超出权限名称的字数:50!' },
            ]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            label="权限类型"
            name="type"
            rules={[
              { required: true, message: '请输入权限类型!' },
              { max: 20, message: '超出权限类型的字数:20!' },
            ]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            label="权限设置"
            name="config"
            rules={[
              { required: true, message: '请输入权限设置!' },
              { max: 255, message: '超出权限设置的字数:255!' },
            ]}
          >
            <Input />
          </Form.Item>
          <Form.Item label="状态" name="state" rules={[{ required: true, message: '请输入状态!' }]}>
            <StateInput />
          </Form.Item>
        </Form>
      </div>
    </UpdateDialog>
  );
};

export default PermissionUpdate;
