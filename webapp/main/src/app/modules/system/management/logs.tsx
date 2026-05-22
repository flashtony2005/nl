import React from 'react';
import { Logs } from 'react-infosys';
import { changeLogLevel, useManagement, ManagementType } from './hook';
import { Insances } from './instances';

export const LogsPage = () => {
  const [logs, isFetching, reload, setInstance, instance] = useManagement(ManagementType.LOGGERS);

  const changeLevel = (loggerName, level) => async () => {
    await changeLogLevel(loggerName, level, instance);
    reload();
  };

  return (
    <div>
      <Insances onChange={setInstance} />
      <Logs logs={logs} changeLevel={changeLevel} isFetching={isFetching} />
    </div>
  );
};

export default LogsPage;
