import React from 'react';
import { Health } from 'react-infosys';
import { useManagement, ManagementType } from './hook';
import { Insances } from './instances';

export const HealthPage = () => {
  const [health, isFetching, reload, setInstance] = useManagement(ManagementType.HEALTH);

  return (
    <div>
      <Insances onChange={setInstance} />
      <Health health={health} reload={reload} isFetching={isFetching} />
    </div>
  );
};

export default HealthPage;
