import React, { useEffect, useReducer, useState } from 'react';
import { Row, Col, Modal, Input, Form } from 'antd';
import { Context, init, initialState, reducer, select } from './reducer';
import Diagram from './diagram';
import Definitions from './definitions';
import { Button } from 'reactstrap';
import { newDiagramXML } from 'react-infosys';

const layout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};

export const Workflow = props => {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [visible, setVisible] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    init(dispatch);
  }, []);

  const createNewDiagram = async () => {
    try {
      const value = await form.validateFields();
      select(dispatch, { name: 'new', content: newDiagramXML(value.id, value.name) });
      setVisible(false);
      form.resetFields();
    } catch (e) {
      return;
    }
  };

  return (
    <Context.Provider value={dispatch}>
      <div>
        <Row gutter={16}>
          <Col span={6}>
            <Definitions state={state} />
            <Button onClick={() => setVisible(true)} color="primary" block>
              新增
            </Button>
          </Col>
          <Col span={18}>
            <Diagram state={state} />
          </Col>
        </Row>
      </div>
      <Modal visible={visible} onCancel={() => setVisible(false)} onOk={createNewDiagram}>
        <Form form={form} {...layout} autoComplete="off" style={{ margin: 20 }}>
          <Form.Item
            name="id"
            label="ID"
            rules={[{ required: true }, { pattern: /^[a-zA-Z_][^ ]*$/, message: '必需是字母或下划线开头，不包含空格的字符串' }]}
          >
            <Input />
          </Form.Item>
          <Form.Item name="name" label="Name" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
        </Form>
      </Modal>
    </Context.Provider>
  );
};

export default Workflow;
