import React, { useEffect, useState } from 'react';
import { Form, Input, Select, Button, message, List } from 'antd';
import { ErrorBoundaryRoute, useApp } from 'react-infosys';
import { getTemplate, getTables, genCode } from './api';
import TableFieldsDialog from '../field_dictionary/table-fields';

const layout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 16 },
};
export const Gencode = props => {
  const [form] = Form.useForm();
  const [children, setChildren] = useState([]);
  const app = useApp();
  const [selectedTable, setSelectedTable] = useState([] as any[]);

  useEffect(() => {
    getTables().then(res => {
      setChildren(
        res.data.map(t => (
          <Select.Option key={t.Name}>
            {t.Name} - {t.Comment}
          </Select.Option>
        ))
      );
    });
    handleSelect();
  }, []);

  const handleSubmit = e => {
    app.loading.start();
    genCode(e)
      .then(() => {
        message.success('生成成功');
      })
      .catch(() => {
        message.success('生成失败');
      })
      .finally(app.loading.stop);
  };

  const handleSelect = (e = 'template') => {
    getTemplate(e).then(res => {
      form.setFieldsValue({ template: res.data });
    });
  };

  const handleTableSelect = (e, c) => {
    setSelectedTable([...selectedTable, { name: e, comment: c.children }]);
  };
  const handleTableDeselect = e => {
    setSelectedTable(selectedTable.filter(t => t.name !== e));
  };

  const handleEditTable = e => {
    props.history.push(`${props.match.url}/${e}?from=${props.match.url}`);
  };

  return (
    <div>
      <h2>代码生成</h2>
      <div style={{ padding: '10px 100px' }}>
        <Form form={form} {...layout} onFinish={handleSubmit} autoComplete="off">
          <Form.Item label="模板选择">
            <Select onSelect={handleSelect}>
              <Select.Option key="template">常规模板</Select.Option>
              <Select.Option key="template-workflow">工作流模板</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item label="模板配置" name="template" rules={[{ required: true, message: '模板配置不能为空!' }]}>
            <Input.TextArea rows={10} />
          </Form.Item>
          <Form.Item label="表名" name="tables" rules={[{ required: true, message: '表名不能为空!' }]}>
            <Select mode="tags" style={{ width: '100%' }} onSelect={handleTableSelect} onDeselect={handleTableDeselect}>
              {children}
            </Select>
          </Form.Item>
          <Form.Item wrapperCol={{ offset: 6, span: 18 }}>
            <Button type="primary" htmlType="submit">
              提交
            </Button>
          </Form.Item>
        </Form>
        <div style={{ textAlign: 'center', width: 500, margin: 'auto' }}>
          <List
            header="已选择表"
            bordered
            rowKey="name"
            dataSource={selectedTable}
            renderItem={item => (
              <List.Item
                actions={[
                  <a key="edit" onClick={() => handleEditTable(item.name)}>
                    编辑
                  </a>,
                ]}
              >
                <div>{item.comment}</div>
              </List.Item>
            )}
          />
          <ErrorBoundaryRoute exact path={`${props.match.url}/:table`} component={TableFieldsDialog} />
        </div>
      </div>
    </div>
  );
};

export default Gencode;
