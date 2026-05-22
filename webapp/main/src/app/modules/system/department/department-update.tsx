import React, { useState, useEffect } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { Form, Input, InputNumber, DatePicker } from 'antd';
import { UpdateDialog, useTable, DictionarySelecter, StateInput } from 'react-infosys';
import moment from 'moment';
import { tableConfig } from './department';
import useDepartment, { department_type } from './department-hooks';

const layout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};

export const DepartmentUpdate = (props: RouteComponentProps<any>) => {
  const [form] = Form.useForm();
  const [data, setData] = useState<any>({});
  const { reload } = useTable(tableConfig);
  const { get, update, onDialogClose, isNew } = useDepartment();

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
    <UpdateDialog title="部门信息" onClose={onDialogClose} saveMethod={saveMethod}>
      <div>
        <Form form={form} {...layout} initialValues={data}>
          <Form.Item
            label="部门名称"
            name="name"
            rules={[
              { required: true, message: '请输入部门名称!' },
              { max: 100, message: '超出部门名称的字数:100!' },
            ]}
          >
            <Input />
          </Form.Item>
          <Form.Item label="部门简称" name="shortName" rules={[{ max: 50, message: '超出部门简称的字数:50!' }]}>
            <Input />
          </Form.Item>
          <Form.Item label="所属企业" name="enterprise" rules={[]}>
            <DictionarySelecter url="system/api/enterprise/dictionary" emptyOption />
          </Form.Item>
          <Form.Item label="部门类型" name="type" rules={[]}>
            <DictionarySelecter dictionary={department_type} emptyOption />
          </Form.Item>
          <Form.Item label="上级部门" name="parentDepartment" rules={[]}>
            <DictionarySelecter url="system/api/department/dictionary" emptyOption cache={false} />
          </Form.Item>
          <Form.Item label="负责人" name="leader" rules={[{ max: 50, message: '超出负责人的字数:50!' }]}>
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

export default DepartmentUpdate;
