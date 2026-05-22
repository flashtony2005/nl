import React, { useMemo } from 'react';
import { Metrics } from 'react-infosys';
import { ManagementType, useManagement } from './hook';
import { Insances } from './instances';

export const MetricsPage = () => {
  const [metrics, isFetching1, reload1, setInstance1] = useManagement(ManagementType.METRICS);

  const [threadDump, isFetching2, reload2, setInstance2] = useManagement(ManagementType.THREADDUMP);

  const setInstance = e => {
    setInstance1(e);
    setInstance2(e);
  };

  const reload = () => {
    reload1();
    reload2();
  };

  const isFetching = useMemo(() => {
    return isFetching1 || isFetching2;
  }, [isFetching1, isFetching2]);

  return (
    <div>
      <Insances onChange={setInstance} />
      <Metrics metrics={metrics} threadDump={threadDump} reload={reload} isFetching={isFetching} />
    </div>
  );
};

export default MetricsPage;
