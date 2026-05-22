import axios from 'axios';
import { useState, useEffect, useCallback } from 'react';

const baseUrl = 'system/api/management';

export const getInstances = async () => {
  const res = await axios.get(`${baseUrl}/instances`);
  return res.data;
};

export const getManagementInfo = async (instance, type) => {
  const res = await axios.get(`${baseUrl}/info/${type}?i=${instance}`);
  return res.data;
};

export const changeLogLevel = async (name, configuredLevel, instance) => {
  const body = { configuredLevel };
  const res = await axios.post(`${baseUrl}/loggers/${name}?i=${instance}`, body);
  return res.data;
};

export const ManagementType = {
  HEALTH: 'health',
  CONFIGPROPS: 'configprops',
  ENV: 'env',
  LOGGERS: 'loggers',
  METRICS: 'imetrics',
  THREADDUMP: 'threaddump',
};

export const useManagement = type => {
  const [instance, setInstance] = useState<any>();
  const [data, setData] = useState<any>({});
  const [isFetching, setIsFetching] = useState(false);
  const [count, setCount] = useState(1);

  const reload = useCallback(() => setCount(r => r + 1), []);

  useEffect(() => {
    if (instance) {
      setIsFetching(true);
      getManagementInfo(instance, type)
        .then(d => setData(d))
        .finally(() => setIsFetching(false));
    }
  }, [instance, type, count]);

  return [data, isFetching, reload, setInstance, instance];
};
