import React, { useState, useEffect } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { Form, Input, InputNumber, DatePicker } from 'antd';
import { UpdateDialog, useTable } from 'react-infosys';
import moment from 'moment';
import { tableConfig } from './authority';
import useAuthority from './authority-hooks';

const layout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};

export const AuthorityUpdate = (props: RouteComponentProps<any>) => {
  const [form] = Form.useForm();
  const [data, setData] = useState<any>({});
  const { reload } = useTable(tableConfig);
  const { get, update, onDialogClose, isNew } = useAuthority();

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
    <UpdateDialog title="角色信息" onClose={onDialogClose} saveMethod={saveMethod}>
      <div>
        <Form form={form} {...layout} initialValues={data}>
          <Form.Item
            label="角色名称"
            name="name"
            rules={[
              { required: true, message: '请输入角色名称!' },
              { max: 50, message: '超出角色名称的字数:50!' },
            ]}
          >
            <Input />
          </Form.Item>
          <Form.Item label="角色描述" name="description" rules={[{ max: 50, message: '超出角色描述的字数:50!' }]}>
            <Input />
          </Form.Item>
        </Form>
      </div>
    </UpdateDialog>
  );
};

export default AuthorityUpdate;
