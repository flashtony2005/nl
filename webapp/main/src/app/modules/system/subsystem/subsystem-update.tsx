import React, { useState, useEffect } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { Form, Input, InputNumber, DatePicker } from 'antd';
import { UpdateDialog, useTable, StateInput } from 'react-infosys';
import moment from 'moment';
import { tableConfig } from './subsystem';
import useSubsystem from './subsystem-hooks';

const layout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};

export const SubsystemUpdate = (props: RouteComponentProps<any>) => {
  const [form] = Form.useForm();
  const [data, setData] = useState<any>({});
  const { reload } = useTable(tableConfig);
  const { get, update, onDialogClose, isNew } = useSubsystem();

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
    <UpdateDialog title="子系统" onClose={onDialogClose} saveMethod={saveMethod}>
      <div>
        <Form form={form} {...layout} initialValues={data}>
          <Form.Item
            label="标题"
            name="text"
            rules={[
              { required: true, message: '请输入标题!' },
              { max: 50, message: '超出标题的字数:50!' },
            ]}
          >
            <Input />
          </Form.Item>
          <Form.Item label="链接" name="url" rules={[{ max: 255, message: '超出链接的字数:255!' }]}>
            <Input />
          </Form.Item>
          <Form.Item label="图标" name="icon" rules={[{ max: 50, message: '超出图标的字数:50!' }]}>
            <Input />
          </Form.Item>
          <Form.Item label="排序" name="sort" rules={[{ required: true, message: '请输入排序!' }]}>
            <InputNumber style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item label="状态" name="state" rules={[{ required: true, message: '请输入状态!' }]}>
            <StateInput />
          </Form.Item>
        </Form>
      </div>
    </UpdateDialog>
  );
};

export default SubsystemUpdate;
