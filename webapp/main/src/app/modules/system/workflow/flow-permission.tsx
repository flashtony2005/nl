import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Form } from 'antd';
import { Badge } from 'reactstrap';
import axios from 'axios';
import { toNumber } from 'lodash';
import { DictionarySelecter } from 'react-infosys';

interface FlowPermissionProps {
  process: string;
  flow: string;
  name: string;
  onChange?: (any) => void;
}
const layout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};
const isEnd = flow => {
  return flow.startsWith('flow_end') || flow.startsWith('flow_terminate');
};
const isAuto = flow => {
  return flow.startsWith('flow_back') || flow.startsWith('flow_auto');
};
const actionColor = flow => {
  if (flow.startsWith('flow_terminate')) {
    return 'danger';
  } else if (isAuto(flow)) {
    return 'info';
  }
  return 'primary';
};
export const FlowPermission = ({ process, flow, name, onChange }: FlowPermissionProps) => {
  const [form] = Form.useForm();
  const [data, setData] = useState<any>({});

  const handleFieldsChange = useCallback((changedFields, allFields) => {
    onChange && onChange({ ...data, ...form.getFieldsValue() });
  }, []);

  useEffect(() => {
    if (!isEnd(flow) && !isAuto(flow)) {
      axios.get(`workflow/api/workflow_permission/${process}/${flow}`).then(res => {
        if (res.data.roles) {
          res.data.roles = res.data.roles.split(',');
        } else {
          res.data.roles = [];
        }
        if (res.data.peoples) {
          res.data.peoples = res.data.peoples.split(',').map(p => toNumber(p));
        } else {
          res.data.peoples = [];
        }
        setData(res.data);
        form.resetFields();
      });
    }
  }, [process, flow, form]);

  const permissions = useMemo(() => {
    if (isEnd(flow)) {
      return <span>无权限设置</span>;
    } else if (isAuto(flow)) {
      return <span>自动权限设置</span>;
    } else {
      return (
        <Form form={form} {...layout} initialValues={data} onFieldsChange={handleFieldsChange}>
          <Form.Item label="用户" name="peoples">
            <DictionarySelecter mode="multiple" url="system/api/user/dictionary" />
          </Form.Item>
          <Form.Item label="角色" name="roles">
            <DictionarySelecter mode="multiple" url="system/api/authority/dictionary" />
          </Form.Item>
        </Form>
      );
    }
  }, [flow, handleFieldsChange, data, form]);

  return (
    <div>
      <Badge color={actionColor(flow)}>
        <span style={{ fontSize: '1rem' }}>{name}</span>
      </Badge>
      <div style={{ padding: '10px 0' }}>{permissions}</div>
    </div>
  );
};

export default FlowPermission;
