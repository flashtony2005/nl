import React from 'react';
import { Configuration } from 'react-infosys';
import { ManagementType, useManagement } from './hook';
import { Insances } from './instances';

export const ConfigurationPage = () => {
  const [configProps, , , setInstance1] = useManagement(ManagementType.CONFIGPROPS);

  const [env, , , setInstance2] = useManagement(ManagementType.ENV);

  const setInstance = e => {
    setInstance1(e);
    setInstance2(e);
  };

  return (
    <div>
      <Insances onChange={setInstance} />
      <Configuration configProps={configProps} env={env} />
    </div>
  );
};

export default ConfigurationPage;
