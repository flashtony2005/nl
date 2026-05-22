import React, { useEffect } from 'react';
import { Form, Input, message } from 'antd';
import { UpdateDialog } from 'react-infosys';
import axios from 'axios';

const layout = {
  labelCol: { span: 8 },
  wrapperCol: { span: 16 },
};

function testPassword(pwString) {
  let strength = 0;
  strength += /[A-Z]+/.test(pwString) ? 1 : 0;
  strength += /[a-z]+/.test(pwString) ? 1 : 0;
  strength += /[0-9]+/.test(pwString) ? 1 : 0;
  strength += /[\W]+/.test(pwString) ? 1 : 0;
  return strength;
}

export const UserInfo = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
  const [form] = Form.useForm();
  const [data, setData] = React.useState<any>();

  const saveMethod = async () => {
    try {
      const values = await form.validateFields();
      const res = await axios.post('system/api/account/change-password', values);
      if (res.data.success) {
        message.success('修改密码成功!');
        return true;
      } else {
        message.error(res.data.message);
        return false;
      }
    } catch (e) {
      return false;
    }
  };
  const onCloseIt = () => {
    form.resetFields();
    onClose();
  };
  return (
    <UpdateDialog title="用户信息" saveMethod={saveMethod} onClose={onCloseIt} size="md" isOpen={isOpen}>
      <div>
        <Form form={form} initialValues={data} {...layout}>
          <Form.Item label="原密码" name="oldPassword" rules={[{ required: true, message: '请输入原密码!' }]}>
            <Input.Password />
          </Form.Item>
          <Form.Item
            label="新密码"
            name="newPassword"
            rules={[
              { required: true, message: '请输入新密码!' },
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
          <Form.Item
            label="确认密码"
            name="confirmPassword"
            rules={[
              { required: true, message: '请输入确认密码!' },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('newPassword') === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error('与新密码不一致!'));
                },
              }),
            ]}
          >
            <Input.Password />
          </Form.Item>
        </Form>
      </div>
    </UpdateDialog>
  );
};

export default UserInfo;
