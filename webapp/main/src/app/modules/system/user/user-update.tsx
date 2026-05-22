import React, { useState, useEffect } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { Form, Input } from 'antd';
import { Alert, Row, Col } from 'reactstrap';
import { UpdateDialog, useTable, StateInput, DictionarySelecter } from 'react-infosys';
import moment from 'moment';
import { tableConfig } from './user';
import useUser from './user-hooks';

const layout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};

function testPassword(pwString) {
  let strength = 0;
  strength += /[A-Z]+/.test(pwString) ? 1 : 0;
  strength += /[a-z]+/.test(pwString) ? 1 : 0;
  strength += /[0-9]+/.test(pwString) ? 1 : 0;
  strength += /[\W]+/.test(pwString) ? 1 : 0;
  return strength;
}

export const UserUpdate = (props: RouteComponentProps<any>) => {
  const [form] = Form.useForm();
  const [data, setData] = useState<any>({});
  const { reload } = useTable(tableConfig);
  const { get, update, onDialogClose, isNew } = useUser();

  useEffect(() => {
    if (isNew()) {
      setData({ activated: true, langKey: 'zh-cn' });
    } else {
      get().then(res => {
        setData({
          ...res.data,
          authorities: res.data.authorities.map(auth => auth.name),
        });
        form.resetFields();
      });
    }
  }, [form, get, isNew]);

  const saveMethod = async () => {
    try {
      const values = await form.validateFields();
      await update({
        ...data,
        ...values,
        authorities: values.authorities.map(authName => ({ name: authName })),
      }).then(reload);
      return true;
    } catch (e) {
      return false;
    }
  };

  return (
    <UpdateDialog title="用户信息" onClose={onDialogClose} saveMethod={saveMethod}>
      <div>
        <Form form={form} {...layout} initialValues={data}>
          <Row xs={2}>
            <Col>
              <Form.Item label="姓名" name="lastName" rules={[{ max: 50, message: '超出名的字数:50!' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item
                label="登录名"
                name="login"
                rules={[
                  { required: true, message: '请输入登录名!' },
                  { max: 50, message: '超出登录名的字数:50!' },
                ]}
              >
                <Input />
              </Form.Item>
            </Col>
            {isNew() ? (
              <>
                <Col>
                  <Form.Item
                    label="密码"
                    name="password"
                    rules={[
                      { required: true, message: '请输入密码!' },
                      { min: 8, message: '密码长度至少为8位!' },
                      () => ({
                        validator(_, value) {
                          const strength = testPassword(value);
                          if (strength >= 4) {
                            return Promise.resolve();
                          }
                          return Promise.reject(new Error('密码应包含数字、大小写字母和特殊字符!'));
                        },
                      }),
                    ]}
                  >
                    <Input.Password />
                  </Form.Item>
                </Col>
                <Col>
                  <Form.Item
                    label="确认密码"
                    name="confirmPassword"
                    rules={[
                      { required: true, message: '请输入确认密码!' },
                      ({ getFieldValue }) => ({
                        validator(_, value) {
                          if (!value || getFieldValue('password') === value) {
                            return Promise.resolve();
                          }
                          return Promise.reject(new Error('与密码不一致!'));
                        },
                      }),
                    ]}
                  >
                    <Input.Password />
                  </Form.Item>
                </Col>
              </>
            ) : null}
            <Col>
              <Form.Item
                label="电子邮箱"
                name="email"
                rules={[
                  { max: 191, message: '超出电子邮箱的字数:191!' },
                  { type: 'email', message: '请录入正确邮箱地址!' },
                ]}
              >
                <Input />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="单位" name="enterprise">
                <DictionarySelecter url="system/api/enterprise/dictionary" cache={false} emptyOption />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="部门" name="department">
                <DictionarySelecter url="system/api/department/dictionary" cache={false} emptyOption />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="状态" name="activated" rules={[{ required: true, message: '请输入可用!' }]}>
                <StateInput />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="语言" name="langKey" rules={[{ max: 10, message: '超出语言的字数:10!' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="权限" name="authorities" rules={[{ required: true, message: '请输入权限!' }]}>
                <DictionarySelecter mode="multiple" url="system/api/authority/dictionary" cache={false} />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </div>
    </UpdateDialog>
  );
};

export default UserUpdate;
