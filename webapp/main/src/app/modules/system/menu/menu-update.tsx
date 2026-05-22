import React, { useState, useEffect } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { Form, Input, InputNumber, DatePicker } from 'antd';
import { UpdateDialog, useTable, DictionarySelecter, StateInput } from 'react-infosys';
import axios from 'axios';
import { includes } from 'lodash';
import { tableConfig } from './menu';
import useMenu from './menu-hooks';

const layout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};

export const MenuUpdate = (props: RouteComponentProps<any>) => {
  const [form] = Form.useForm();
  const [data, setData] = useState<any>({});
  const { reload } = useTable(tableConfig);
  const { get, update, onDialogClose, isNew } = useMenu();
  const [parentIdDictionary, setParentIdDictionary] = useState([]);

  useEffect(() => {
    if (isNew()) {
      setData({ state: true });
    } else {
      get().then(res => {
        setData(res.data);
        fetchParentIdDictionary(res.data.systemId);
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

  const fetchParentIdDictionary = subsystem => {
    if (subsystem) {
      axios.get(`system/api/menu/${subsystem}/dictionary`).then(res => setParentIdDictionary(res.data));
    }
  };

  const handleFieldsChange = changedFields => {
    if (changedFields.some(f => includes(f.name, 'systemId'))) {
      fetchParentIdDictionary(form.getFieldValue('systemId'));
      form.setFieldsValue({ parentId: null });
    }
  };

  return (
    <UpdateDialog title="系统菜单" onClose={onDialogClose} saveMethod={saveMethod}>
      <div>
        <Form form={form} {...layout} initialValues={data} onFieldsChange={handleFieldsChange}>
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
          <Form.Item label="所属子系统" name="systemId" rules={[]}>
            <DictionarySelecter url="system/api/subsystem/dictionary" emptyOption />
          </Form.Item>
          <Form.Item label="父菜单" name="parentId" rules={[]}>
            <DictionarySelecter dictionary={parentIdDictionary} emptyOption />
          </Form.Item>
          <Form.Item label="状态" name="state" rules={[{ required: true, message: '请输入状态!' }]}>
            <StateInput />
          </Form.Item>
        </Form>
      </div>
    </UpdateDialog>
  );
};

export default MenuUpdate;
