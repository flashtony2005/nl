import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { Form, Input, message } from 'antd';
import { UpdateDialog, useTable, StateInput, StateText, ListInput } from 'react-infosys';
import { isEmpty } from 'lodash';
import { tableConfig } from './dictionary';
import useDictionary from './dictionary-hooks';

const columns = [
  {
    title: '代码',
    dataIndex: 'code',
    required: true,
  },
  {
    title: '名称',
    dataIndex: 'name',
    required: true,
  },
  {
    title: '附加信息',
    dataIndex: 'hold1',
  },
  {
    title: '附加信息',
    dataIndex: 'hold2',
  },
  {
    title: '附加信息',
    dataIndex: 'hold3',
  },
  {
    title: '状态',
    dataIndex: 'state',
    input: () => <StateInput />,
    text: value => <StateText value={value} />,
  },
];

const layout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};
export const DictionaryUpdate = (props: RouteComponentProps<any>) => {
  const [form] = Form.useForm();
  const [data, setData] = useState<any>({});
  const { reload } = useTable(tableConfig);
  const { get, update, onDialogClose, isNew } = useDictionary();
  const [listValue, setListValue] = useState<any[]>();
  const [dicts, setDicts] = useState<any>();
  const listInput = useRef<{ validate: () => boolean }>();

  useEffect(() => {
    if (isNew()) {
      // setData({});
    } else {
      get().then(res => {
        setData(res.data);
        setListValue(res.data.dataSource);
        form.resetFields();
      });
    }
  }, [form, get, isNew]);

  const saveMethod = async () => {
    try {
      if (isEmpty(dicts.data)) {
        message.error('请添加至少一项数据字典');
        return;
      }
      if (!listInput.current.validate()) {
        return;
      }
      const values = await form.validateFields();
      const commitData = dicts.data.map(d => {
        d.catalogCode = values.catalogCode;
        d.catalogName = values.catalogName;
        return d;
      });
      await update({
        data: commitData,
        deleted: dicts.deleted,
      }).then(reload);
      return true;
    } catch (e) {
      return false;
    }
  };

  const handelListChange = useCallback(e => {
    setDicts(e);
  }, []);

  return (
    <UpdateDialog title="数据字典" onClose={onDialogClose} saveMethod={saveMethod}>
      <div>
        <Form form={form} {...layout} initialValues={data}>
          <Form.Item
            label="分类代码"
            name="catalogCode"
            rules={[
              { required: true, message: '请输入分类代码!' },
              { max: 20, message: '超出分类代码的字数:20!' },
            ]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            label="分类名"
            name="catalogName"
            rules={[
              { required: true, message: '请输入分类名!' },
              { max: 50, message: '超出分类名的字数:50!' },
            ]}
          >
            <Input />
          </Form.Item>
        </Form>
        <ListInput
          columns={columns}
          value={listValue}
          rowKey="id"
          onChange={handelListChange}
          defaultRowValue={{ state: true }}
          ref={listInput}
        />
      </div>
    </UpdateDialog>
  );
};

export default DictionaryUpdate;
