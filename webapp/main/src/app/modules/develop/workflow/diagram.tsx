import React, { useContext, useRef } from 'react';
import { Button, ButtonGroup, ButtonToolbar } from 'reactstrap';
import { Space, Modal, Tooltip } from 'antd';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { BpmnModeler, useApp } from 'react-infosys';
import { componenProps, Context, save, init, remove, select } from './reducer';

import 'bpmn-js/dist/assets/diagram-js.css';
import 'bpmn-js/dist/assets/bpmn-font/css/bpmn.css';
import 'bpmn-js/dist/assets/bpmn-font/css/bpmn-codes.css';
import 'bpmn-js/dist/assets/bpmn-font/css/bpmn-embedded.css';
import 'bpmn-js-properties-panel/dist/assets/properties-panel.css';
import 'bpmn-js-properties-panel/dist/assets/element-templates.css';

export const Diagram = ({ state }: componenProps) => {
  const dispatch = useContext(Context);
  const modeler = useRef<any>();
  const app = useApp();
  const { selected } = state;
  const fileInput = useRef<any>();

  const handleSave = () => {
    Modal.confirm({
      title: '确认保存吗？',
      content: '系统将自动发布该流程，已有流程不会受影响，是否继续？',
      async onOk() {
        app.loading.start();
        try {
          const { xml } = await modeler.current.getXml();
          await save(dispatch, { ...selected, content: xml });
          await init(dispatch);
        } finally {
          app.loading.stop();
        }
      },
    });
  };

  const handleRemove = () => {
    if (selected.key) {
      Modal.confirm({
        title: '确认删除吗？',
        async onOk() {
          await remove(dispatch, selected.key);
          await init(dispatch);
        },
      });
    }
  };

  const handleExport = async () => {
    app.loading.start();
    try {
      const { xml } = await modeler.current.getXml();
      const blob = new Blob([xml], { type: 'application/bpmn20-xml' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.target = '_blank';
      a.download = selected.key + '.bpmn';
      a.click();
    } finally {
      app.loading.stop();
    }
  };

  const handleImport = () => {
    fileInput.current.click();
  };

  const handleFileChange = e => {
    const files = e.target.files;
    const file = files[0];
    const reader = new FileReader();
    reader.onload = function (fileReader) {
      const xml = fileReader.target.result;
      select(dispatch, {
        ...selected,
        content: xml,
      });
    };
    reader.readAsText(file);
  };

  const handleUndo = () => {
    modeler.current.getModeler().get('commandStack').undo();
  };

  const handleRedo = () => {
    modeler.current.getModeler().get('commandStack').redo();
  };

  return (
    <>
      {selected ? (
        <>
          <div style={{ paddingLeft: '2rem' }}>
            <ButtonToolbar>
              <Space>
                <ButtonGroup>
                  <Tooltip title="保存">
                    <Button onClick={handleSave} outline color="dark" size="sm">
                      <FontAwesomeIcon icon="save" />
                    </Button>
                  </Tooltip>
                  <Tooltip title="删除">
                    <Button onClick={handleRemove} outline color="dark" size="sm">
                      <FontAwesomeIcon icon="trash" />
                    </Button>
                  </Tooltip>
                </ButtonGroup>
                <ButtonGroup>
                  <Tooltip title="撤销">
                    <Button onClick={handleUndo} outline color="dark" size="sm">
                      <FontAwesomeIcon icon="undo" />
                    </Button>
                  </Tooltip>
                  <Tooltip title="恢复">
                    <Button onClick={handleRedo} outline color="dark" size="sm">
                      <FontAwesomeIcon icon="redo" />
                    </Button>
                  </Tooltip>
                  <Tooltip title="导入工作流定义文件">
                    <Button onClick={handleImport} outline color="dark" size="sm">
                      <FontAwesomeIcon icon="file-import" />
                    </Button>
                  </Tooltip>
                  <Tooltip title="导出工作流定义文件">
                    <Button onClick={handleExport} outline color="dark" size="sm">
                      <FontAwesomeIcon icon="file-export" />
                    </Button>
                  </Tooltip>
                </ButtonGroup>
              </Space>
            </ButtonToolbar>
          </div>
          <div>
            <BpmnModeler diagramXML={selected.content} ref={modeler} />
          </div>
          <input type="file" onChange={handleFileChange} ref={fileInput} accept=".bpmn,.xml" style={{ display: 'none' }} />
        </>
      ) : (
        <h4>请选择工作流</h4>
      )}
    </>
  );
};

export default Diagram;
