import React, { useState, useEffect } from 'react';
import { Select } from 'antd';
import { Badge } from 'reactstrap';
import { getInstances } from './hook';

const { Option } = Select;

interface InstancesProps {
  onChange: (e) => void;
}

export const Insances = ({ onChange }: InstancesProps) => {
  const [select, setSelect] = useState();
  const [instances, setInstances] = useState<any[]>([]);

  useEffect(() => {
    getInstances().then(d => {
      setInstances(d);
      if (d && d.length > 0) {
        setSelect(d[0].uri + d[0]['management.context-path']);
      }
    });
  }, []);

  useEffect(() => {
    onChange(select);
  }, [select, onChange]);

  const handleChange = e => setSelect(e);

  return (
    <div>
      <Select onChange={handleChange} value={select} style={{ width: '100%' }}>
        {instances.map((i, idx) => (
          <Option key={idx} value={i.uri + i['management.context-path']}>
            <Badge color="success">{i.service}</Badge> <Badge color="info">{i.instance}</Badge>
          </Option>
        ))}
      </Select>
    </div>
  );
};
