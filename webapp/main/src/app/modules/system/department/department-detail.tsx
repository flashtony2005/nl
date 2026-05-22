import React, { useState, useEffect } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { Row, Descriptions } from 'antd';
import { DetailDialog, StateText, DictionaryText } from 'react-infosys';
import useDepartment, { department_type } from './department-hooks';

export const DepartmentDetail = (props: RouteComponentProps<any>) => {
  const [data, setData] = useState<any>({});
  const { get, onDialogClose } = useDepartment();

  useEffect(() => {
    get().then(res => setData(res.data));
  }, [get]);

  return (
    <DetailDialog title="部门信息" onClose={onDialogClose}>
      <div>
        <Descriptions title="部门信息">
          <Descriptions.Item label="部门编号">{data.id}</Descriptions.Item>
          <Descriptions.Item label="部门名称">{data.name}</Descriptions.Item>
          <Descriptions.Item label="部门简称">{data.shortName}</Descriptions.Item>
          <Descriptions.Item label="所属企业">{data.enterprise}</Descriptions.Item>
          <Descriptions.Item label="部门类型">
            <DictionaryText value={data.type} dictionary={department_type} />
          </Descriptions.Item>
          <Descriptions.Item label="上级部门">{data.parentDepartment}</Descriptions.Item>
          <Descriptions.Item label="负责人">{data.leader}</Descriptions.Item>
          <Descriptions.Item label="联系电话">{data.contact}</Descriptions.Item>
          <Descriptions.Item label="状态">
            <StateText value={data.state} />
          </Descriptions.Item>
        </Descriptions>
      </div>
    </DetailDialog>
  );
};

export default DepartmentDetail;
