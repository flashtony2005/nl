import React, { useState, useEffect } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { Form, Input, InputNumber, DatePicker } from 'antd';
import { UpdateDialog, useTable, StateInput, DictionarySelecter } from 'react-infosys';
import moment from 'moment';
import { tableConfig } from './enterprise';
import useEnterprise from './enterprise-hooks';

const layout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};

export const EnterpriseUpdate = (props: RouteComponentProps<any>) => {
  const [form] = Form.useForm();
  const [data, setData] = useState<any>({});
  const { reload } = useTable(tableConfig);
  const { get, update, onDialogClose, isNew } = useEnterprise();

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
    <UpdateDialog title="企业信息" onClose={onDialogClose} saveMethod={saveMethod}>
      <div>
        <Form form={form} {...layout} initialValues={data}>
          <Form.Item
            label="企业名称"
            name="name"
            rules={[
              { required: true, message: '请输入企业名称!' },
              { max: 100, message: '超出企业名称的字数:100!' },
            ]}
          >
            <Input />
          </Form.Item>
          <Form.Item label="企业简称" name="shortName" rules={[{ max: 50, message: '超出企业简称的字数:50!' }]}>
            <Input />
          </Form.Item>
          <Form.Item label="企业类型" name="type" rules={[]}>
            <DictionarySelecter dictionary="sys_enterprise" emptyOption />
          </Form.Item>
          <Form.Item label="法人代表" name="legal" rules={[{ max: 50, message: '超出法人代表的字数:50!' }]}>
            <Input />
          </Form.Item>
          <Form.Item label="联系电话" name="contact" rules={[{ max: 100, message: '超出联系电话的字数:100!' }]}>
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

export default EnterpriseUpdate;
