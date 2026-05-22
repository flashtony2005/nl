import React, { useContext, useCallback, useState } from 'react';
import { Drawer, Button } from 'antd';
import { isEmpty, sortBy } from 'lodash';
import { BpmnViewer } from 'react-infosys';
import FlowPermission from './flow-permission';
import { componenProps, Context, savePermission } from './reducer';

import 'bpmn-js/dist/assets/diagram-js.css';
import 'bpmn-js/dist/assets/bpmn-font/css/bpmn.css';
import 'bpmn-js/dist/assets/bpmn-font/css/bpmn-codes.css';
import 'bpmn-js/dist/assets/bpmn-font/css/bpmn-embedded.css';

export const Diagram = ({ state }: componenProps) => {
  const [flows, setFlows] = useState<any[]>([]);
  const [flowPermissions, setFlowPermissions] = useState<any>({});
  const [visible, setVisible] = useState(false);
  const dispatch = useContext(Context);
  const { selected } = state;

  const handleClick = useCallback(e => {
    const { id, type, outgoing } = e;
    if (type === 'bpmn:SequenceFlow') {
      setFlows([e]);
      show();
    } else if (type === 'bpmn:UserTask') {
      setFlows(outgoing.filter(og => og.type === 'bpmn:SequenceFlow'));
      show();
    }
  }, []);

  const onSave = () => {
    if (flowPermissions) {
      const permissions = Object.entries(flowPermissions).map(([key, value]) => {
        const v = value as any;
        return {
          processKey: selected.key,
          taskKey: v.taskKey,
          flowKey: key,
          peoples: v.peoples ? v.peoples.join(',') : null,
          roles: v.roles ? v.roles.join(',') : null,
        };
      });
      if (!isEmpty(permissions)) {
        savePermission(dispatch, permissions).then(() => setVisible(false));
      }
    } else {
      setVisible(false);
    }
  };
  const show = () => {
    setFlowPermissions({});
    setVisible(true);
  };

  const onClose = () => setVisible(false);

  const handlePermissionChange = (e, flow) =>
    setFlowPermissions({
      ...flowPermissions,
      [flow.id]: {
        ...e,
        taskKey: flow.source.id,
      },
    });

  return (
    <>
      {selected ? <BpmnViewer diagramXML={selected.content} onClick={handleClick} /> : <h4>请选择工作流</h4>}
      <Drawer
        title="工作流权限"
        width={320}
        onClose={onClose}
        visible={visible}
        destroyOnClose
        bodyStyle={{ paddingBottom: 80 }}
        footer={
          <div style={{ textAlign: 'right' }}>
            <Button onClick={onClose} style={{ marginRight: 8 }}>
              取消
            </Button>
            <Button onClick={onSave} type="primary">
              保存
            </Button>
          </div>
        }
      >
        {sortBy(flows, flow => flow.id).map(flow => (
          <FlowPermission
            key={flow.id}
            process={selected.key}
            flow={flow.id}
            name={flow.businessObject.name}
            onChange={e => handlePermissionChange(e, flow)}
          />
        ))}
      </Drawer>
    </>
  );
};

export default Diagram;
